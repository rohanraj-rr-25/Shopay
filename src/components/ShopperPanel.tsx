"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import QrCodeScannerRoundedIcon from "@mui/icons-material/QrCodeScannerRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import ShoppingCartCheckoutRoundedIcon from "@mui/icons-material/ShoppingCartCheckoutRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { QRCodeSVG } from "qrcode.react";
import { Scanner, type IDetectedBarcode } from "@yudiel/react-qr-scanner";

import { parseApiResponse } from "@/lib/api";
import type { CartItem, OrderView, ProductView, SessionUser } from "@/types";

type ShopperPanelProps = { user: SessionUser };
type PaymentProvider = "unconfigured" | "razorpay";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void; on(event: string, cb: (response: Record<string, unknown>) => void): void };
  }
}

export function ShopperPanel({ user }: ShopperPanelProps) {
  const [code, setCode] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderView | null>(null);
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [inventoryProducts, setInventoryProducts] = useState<ProductView[]>([]);
  const [paymentProvider, setPaymentProvider] = useState<PaymentProvider>("unconfigured");
  const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const isRazorpay = paymentProvider === "razorpay" && Boolean(razorpayKeyId);

  // Load Razorpay script
  useEffect(() => {
    if (!isRazorpay) return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, [isRazorpay]);

  useEffect(() => {
    let active = true;
    fetch("/api/payments/config")
      .then((res) => res.json())
      .then((config: { provider?: PaymentProvider; razorpayKeyId?: string | null }) => {
        if (!active) return;
        setPaymentProvider(config?.provider === "razorpay" ? "razorpay" : "unconfigured");
        setRazorpayKeyId(config?.razorpayKeyId ?? null);
      })
      .catch(() => {
        if (!active) return;
        setPaymentProvider("unconfigured");
        setRazorpayKeyId(null);
      });
    return () => { active = false; };
  }, []);

  // Fetch live inventory for quick-add chips
  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: { products?: ProductView[] }) => {
        if (active && Array.isArray(data.products)) {
          setInventoryProducts(data.products.filter((p) => p.stock > 0));
        }
      })
      .catch(() => { /* ignore */ });
    return () => { active = false; };
  }, []);

  const executeAddProduct = async (productCode: string) => {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const data = await parseApiResponse<{ product: ProductView }>(
        await fetch(`/api/products?code=${encodeURIComponent(productCode)}`)
      );
      const product = data.product;
      setCart((current) => {
        const found = current.find((item) => item.code === product.code);
        if (found) {
          if (found.quantity >= product.stock) {
            setError(`Only ${product.stock} units of ${product.name} are available.`);
            return current;
          }
          return current.map((item) => item.code === product.code ? { ...item, quantity: item.quantity + 1 } : item);
        }
        return [...current, { ...product, quantity: 1 }];
      });
      setCode("");
      setMessage(`${product.name} added to cart.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add that product.");
    } finally {
      setLoading(false);
    }
  };

  const addProductByCode = async () => {
    if (!code.trim()) { setError("Enter a product SKU before trying to add."); return; }
    await executeAddProduct(code.trim());
  };

  const handleScan = (detectedCodes: IDetectedBarcode[]) => {
    if (detectedCodes && detectedCodes.length > 0) {
      const scanned = detectedCodes[0].rawValue;
      setIsScanning(false);
      void executeAddProduct(scanned);
    }
  };

  const updateQty = (productCode: string, delta: number) => {
    setError(null);
    setCart((current) => {
      const item = current.find((e) => e.code === productCode);
      if (!item) return current;
      const nextQty = item.quantity + delta;
      if (nextQty > item.stock) { setError(`Only ${item.stock} units of ${item.name} available.`); return current; }
      return current.map((e) => e.code === productCode ? { ...e, quantity: nextQty } : e).filter((e) => e.quantity > 0);
    });
  };

  const checkoutRazorpay = async () => {
    if (!window.Razorpay) { setError("Payment system is loading. Please try again."); return; }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const orderData = await parseApiResponse<{ razorpayOrderId: string; amount: number; currency: string; keyId: string }>(
        await fetch("/api/payments/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: Math.round(total * 100), receipt: `cart-${Date.now()}` }),
        })
      );
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          order_id: orderData.razorpayOrderId,
          name: "Shopay",
          description: `${itemCount} item${itemCount !== 1 ? "s" : ""}`,
          prefill: { name: user.name, email: user.email },
          method: { card: true, upi: true, netbanking: true, wallet: true },
          readonly: { email: true },
          retry: { enabled: true, max_count: 2 },
          theme: {
            color: "#000000",
            backdrop_color: "rgba(0, 0, 0, 0.8)",
          },
          modal: {
            backdropclose: true,
            escape: true,
            ondismiss: () => reject(new Error("Payment cancelled.")),
          },
          handler: async (response: Record<string, unknown>) => {
            try {
              const verified = await parseApiResponse<{ order: OrderView }>(
                await fetch("/api/payments/razorpay/verify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                    items: cart.map((item) => ({ productId: item._id, code: item.code, name: item.name, price: item.price, quantity: item.quantity })),
                  }),
                })
              );
              setReceipt(verified.order);
              setCart([]);
              setMessage("Payment successful! Exit QR generated.");
              setSuccessVisible(true);
              resolve();
            } catch (verifyErr) {
              reject(verifyErr);
            }
          },
        });
        rzp.open();
      });
    } catch (err) {
      if (err instanceof Error && err.message !== "Payment cancelled.") {
        setError(err.message);
      } else if (err instanceof Error && err.message === "Payment cancelled.") {
        setError("Payment was cancelled.");
      }
    } finally {
      setLoading(false);
    }
  };

  const checkout = () => {
    if (cart.length === 0) { setError("Add at least one item before checkout."); return; }
    if (isRazorpay) {
      void checkoutRazorpay();
      return;
    }
    setError("Razorpay is not configured. Add Razorpay test API keys before checkout.");
  };

  return (
    <Box sx={{ position: "relative", pb: cart.length > 0 && !receipt ? 10 : 0 }}>
      {/* Scanner overlay */}
      {isScanning && (
        <Box
          sx={{
            position: "fixed", inset: 0, zIndex: 200,
            bgcolor: "#000000",
            display: "flex", flexDirection: "column",
          }}
        >
          {/* Scanner header */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 3, py: 2, zIndex: 10, borderBottom: "1px solid #ffffff" }}>
            <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "#ffffff" }}>
              Point camera at product barcode
            </Typography>
            <IconButton
              onClick={() => setIsScanning(false)}
              sx={{ bgcolor: "#ffffff", color: "#000000", "&:hover": { bgcolor: "rgba(255,255,255,0.8)" } }}
            >
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          {/* Camera view */}
          <Box sx={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <Scanner onScan={handleScan} />
            <Box sx={{ position: "absolute", inset: 0, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Box className="scan-line-container">
                <Box className="scan-line" />
              </Box>
              <Box sx={{ position: "absolute", width: 220, height: 220 }}>
                {["tl", "tr", "bl", "br"].map((pos) => (
                  <Box
                    key={pos}
                    sx={{
                      position: "absolute",
                      width: 36, height: 36,
                      ...(pos.includes("t") ? { top: 0 } : { bottom: 0 }),
                      ...(pos.includes("l") ? { left: 0 } : { right: 0 }),
                      borderColor: "#ffffff",
                      borderStyle: "solid",
                      borderTopWidth: pos.includes("t") ? 4 : 0,
                      borderBottomWidth: pos.includes("b") ? 4 : 0,
                      borderLeftWidth: pos.includes("l") ? 4 : 0,
                      borderRightWidth: pos.includes("r") ? 4 : 0,
                      borderRadius: pos === "tl" ? "8px 0 0 0" : pos === "tr" ? "0 8px 0 0" : pos === "bl" ? "0 0 0 8px" : "0 0 8px 0",
                    }}
                  />
                ))}
              </Box>
            </Box>
          </Box>

          {/* Demo hint */}
          <Box sx={{ px: 3, py: 2.5, textAlign: "center", bgcolor: "#000000", borderTop: "1px solid #ffffff" }}>
            <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: "0.82rem", fontWeight: 600 }}>
              Or tap an item below to add it instantly:
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "center", mt: 1.5 }}>
              {inventoryProducts.slice(0, 8).map((product) => (
                <Chip
                  key={product.code}
                  label={product.name}
                  size="small"
                  onClick={() => { setIsScanning(false); void executeAddProduct(product.code); }}
                  sx={{ cursor: "pointer", fontSize: "0.75rem", fontWeight: 700, color: "#000000", bgcolor: "#ffffff", border: "1.5px solid #ffffff" }}
                  variant="outlined"
                />
              ))}
            </Box>
          </Box>
        </Box>
      )}

      {/* Success / Receipt view */}
      {receipt && successVisible ? (
        <Box className="animate-fade-in-up" sx={{ maxWidth: 480, mx: "auto" }}>
          {/* Success checkmark */}
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Box
              sx={{
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                width: 96, height: 96, borderRadius: "50%",
                bgcolor: "#000000",
                color: "#ffffff",
                border: "3px solid #000000",
                mb: 2.5,
              }}
            >
              <CheckCircleRoundedIcon sx={{ fontSize: 54, color: "#ffffff" }} />
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 900, mb: 1, color: "#000000" }}>Payment Successful!</Typography>
            <Typography color="text.secondary" sx={{ fontWeight: 600 }}>Your exit QR is ready. Show it at the gate.</Typography>
          </Box>

          <Card sx={{ border: "2px solid #000000", boxShadow: "6px 6px 0px #000000", borderRadius: "12px" }}>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2.5}>
                {/* Order info */}
                <Box sx={{ p: 2, borderRadius: "8px", bgcolor: "#ffffff", border: "2px solid #000000" }}>
                  <Typography sx={{ fontWeight: 900, color: "#000000", fontFamily: "monospace", fontSize: "1.1rem" }}>
                    {receipt.orderNumber}
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: "0.8rem", color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
                    {new Date(receipt.createdAt).toLocaleString()}
                  </Typography>
                </Box>

                {/* Items */}
                <Stack spacing={0.75}>
                  {receipt.items.map((item) => (
                    <Box key={item.code} sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: "#000000" }}>{item.name} × {item.quantity}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: "#000000" }}>Rs. {(item.price * item.quantity).toFixed(2)}</Typography>
                    </Box>
                  ))}
                </Stack>

                <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography sx={{ fontWeight: 800, fontSize: "1rem" }}>Total Paid</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 900, color: "#000000" }}>
                    Rs. {receipt.total.toFixed(2)}
                  </Typography>
                </Box>

                <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />

                {/* QR Code */}
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <Box sx={{ p: 2, bgcolor: "#ffffff", border: "2px solid #000000", borderRadius: "10px" }}>
                    <QRCodeSVG value={receipt.exitToken} size={200} />
                  </Box>
                  <Typography variant="body2" sx={{ textAlign: "center", maxWidth: 280, fontSize: "0.8rem", color: "rgba(0,0,0,0.75)", fontWeight: 600 }}>
                    Show this QR to the guard at the exit gate. It will be deactivated after verification.
                  </Typography>
                </Box>

                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => { setReceipt(null); setSuccessVisible(false); setMessage(null); }}
                  sx={{ py: 1.5, borderWidth: 2, "&:hover": { borderWidth: 2 } }}
                >
                  Start New Cart
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      ) : (
        <>
          {/* Manual SKU input area */}
          <Card className="animate-fade-in-up" sx={{ mb: 3, border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack spacing={2}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "8px", bgcolor: "#000000", color: "#ffffff" }}>
                    <QrCodeScannerRoundedIcon sx={{ fontSize: 20, color: "#ffffff" }} />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>Add Items</Typography>
                    <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.7)", fontWeight: 500 }}>Type a SKU or tap the camera to scan</Typography>
                  </Box>
                  <Button
                    variant="contained"
                    onClick={() => setIsScanning(true)}
                    startIcon={<CameraAltRoundedIcon />}
                    sx={{ flexShrink: 0 }}
                  >
                    Scan
                  </Button>
                </Box>

                {/* Manual input */}
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Box
                    component="input"
                    ref={codeInputRef}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void addProductByCode()}
                    placeholder="Type SKU code (e.g. SKU-APPLE)"
                    sx={{
                      flex: 1, px: 2, py: 1.25,
                      background: "#ffffff",
                      border: "2px solid #000000",
                      borderRadius: "6px",
                      color: "#000000", fontSize: "0.9rem", fontWeight: 600,
                      outline: "none",
                      fontFamily: "inherit",
                      "&:focus": {
                        borderWidth: "2.5px",
                      },
                    }}
                  />
                  <Button variant="outlined" onClick={addProductByCode} disabled={loading} sx={{ px: 2.5, flexShrink: 0, borderWidth: 2, "&:hover": { borderWidth: 2 } }}>
                    Add
                  </Button>
                </Box>

                {/* Quick-add chips — live inventory */}
                <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                  {inventoryProducts.length === 0 ? (
                    <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.6)", fontSize: "0.78rem", fontStyle: "italic" }}>
                      No products in inventory yet.
                    </Typography>
                  ) : (
                    inventoryProducts.map((product) => (
                      <Chip
                        key={product.code}
                        label={product.name}
                        onClick={() => void executeAddProduct(product.code)}
                        variant="outlined"
                        size="small"
                        icon={<LocalOfferRoundedIcon sx={{ fontSize: 13, color: "#000000" }} />}
                        sx={{
                          fontSize: "0.75rem", cursor: "pointer", fontWeight: 700,
                          border: "1.5px solid #000000", color: "#000000", bgcolor: "#ffffff",
                          "&:hover": { backgroundColor: "#000000", color: "#ffffff", "& .MuiSvgIcon-root": { color: "#ffffff" } },
                        }}
                      />
                    ))
                  )}
                </Box>

                {message && <Alert severity="success">{message}</Alert>}
                {error && <Alert severity="error">{error}</Alert>}
              </Stack>
            </CardContent>
          </Card>

          {/* Cart */}
          <Card className="animate-fade-in-up" sx={{ border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "8px", bgcolor: "#000000", color: "#ffffff" }}>
                    <ShoppingCartCheckoutRoundedIcon sx={{ fontSize: 20, color: "#ffffff" }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Cart</Typography>
                </Box>
                {cart.length > 0 && (
                  <Chip label={`${itemCount} item${itemCount !== 1 ? "s" : ""}`} size="small" sx={{ bgcolor: "#000000", color: "#ffffff", fontWeight: 800, fontSize: "0.75rem" }} />
                )}
              </Box>

              {cart.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <ShoppingCartCheckoutRoundedIcon sx={{ fontSize: 48, color: "rgba(0,0,0,0.3)", mb: 1 }} />
                  <Typography sx={{ fontSize: "0.88rem", color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
                    No items yet. Scan or type a SKU above.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={0}>
                  {cart.map((item, index) => (
                    <Box
                      key={item.code}
                      className="animate-slide-in"
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "60px 1fr auto",
                        gap: 2, alignItems: "center",
                        p: 1.5, borderRadius: "8px",
                        borderBottom: index < cart.length - 1 ? "1.5px solid #000000" : "none",
                      }}
                    >
                      {/* Image / placeholder */}
                      <Box
                        sx={{
                          width: 60, height: 60, borderRadius: "8px",
                          overflow: "hidden", border: "1.5px solid #000000",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          bgcolor: "#ffffff",
                          flexShrink: 0,
                        }}
                      >
                        {item.image ? (
                          <Image src={item.image} alt={item.name} width={60} height={60} style={{ objectFit: "cover" }} />
                        ) : (
                          <LocalOfferRoundedIcon sx={{ fontSize: 26, color: "#000000" }} />
                        )}
                      </Box>

                      {/* Info */}
                      <Box sx={{ overflow: "hidden" }}>
                        <Typography sx={{ fontWeight: 800, fontSize: "0.95rem", color: "#000000" }}>{item.name}</Typography>
                        <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.7)", fontSize: "0.78rem", fontWeight: 600 }}>
                          Rs. {item.price.toFixed(2)} each
                        </Typography>
                        <Typography sx={{ color: "#000000", fontWeight: 900, fontSize: "0.85rem" }}>
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>

                      {/* Qty controls */}
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, bgcolor: "#ffffff", borderRadius: "6px", border: "1.5px solid #000000", p: 0.5 }}>
                        <IconButton size="small" onClick={() => updateQty(item.code, -1)}>
                          {item.quantity === 1 ? <DeleteOutlineRoundedIcon sx={{ fontSize: 16, color: "#000000" }} /> : <RemoveRoundedIcon sx={{ fontSize: 16, color: "#000000" }} />}
                        </IconButton>
                        <Typography sx={{ minWidth: 24, textAlign: "center", fontWeight: 900, fontSize: "0.95rem" }}>{item.quantity}</Typography>
                        <IconButton size="small" onClick={() => updateQty(item.code, 1)}>
                          <AddRoundedIcon sx={{ fontSize: 16, color: "#000000" }} />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Sticky checkout bar */}
      {cart.length > 0 && !receipt && (
        <Box
          sx={{
            position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 150,
            bgcolor: "#ffffff",
            borderTop: "2px solid #000000",
            px: { xs: 2, md: 3 }, py: 2,
          }}
        >
          <Box sx={{ maxWidth: "lg", mx: "auto", display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography sx={{ fontSize: "0.78rem", color: "rgba(0,0,0,0.7)", fontWeight: 700 }}>
                {itemCount} item{itemCount !== 1 ? "s" : ""} in cart
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900, lineHeight: 1.1,
                  color: "#000000",
                }}
              >
                Rs. {total.toFixed(2)}
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              onClick={checkout}
              disabled={loading}
              startIcon={<PaymentsRoundedIcon />}
              sx={{
                py: 1.5, px: 4, fontSize: "1rem", fontWeight: 900,
                bgcolor: "#000000",
                color: "#ffffff",
                border: "2px solid #000000",
                "&:hover": {
                  bgcolor: "#ffffff",
                  color: "#000000",
                },
                borderRadius: "8px",
                flexShrink: 0,
              }}
            >
              {loading ? "Processing..." : isRazorpay ? "Pay with Razorpay" : "Pay Now"}
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
