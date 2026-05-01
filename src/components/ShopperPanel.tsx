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
          // Only show in-stock items
          setInventoryProducts(data.products.filter((p) => p.stock > 0));
        }
      })
      .catch(() => { /* silently ignore — chips are non-critical */ });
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
            color: "#14b8a6",
            backdrop_color: "rgba(10, 14, 23, 0.82)",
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
            background: "rgba(0,0,0,0.95)",
            display: "flex", flexDirection: "column",
          }}
        >
          {/* Scanner header */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 3, py: 2, zIndex: 10 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#f1f5f9" }}>
              Point camera at product barcode
            </Typography>
            <IconButton
              onClick={() => setIsScanning(false)}
              sx={{ background: "rgba(255,255,255,0.1)", color: "#fff", "&:hover": { background: "rgba(255,255,255,0.2)" } }}
            >
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          {/* Camera view */}
          <Box sx={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <Scanner onScan={handleScan} />
            {/* Overlay guides */}
            <Box sx={{ position: "absolute", inset: 0, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Animated scan line */}
              <Box className="scan-line-container">
                <Box className="scan-line" />
              </Box>
              {/* Corner brackets */}
              <Box sx={{ position: "absolute", width: 220, height: 220 }}>
                {["tl", "tr", "bl", "br"].map((pos) => (
                  <Box
                    key={pos}
                    sx={{
                      position: "absolute",
                      width: 36, height: 36,
                      ...(pos.includes("t") ? { top: 0 } : { bottom: 0 }),
                      ...(pos.includes("l") ? { left: 0 } : { right: 0 }),
                      borderColor: "#5eead4",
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
          <Box sx={{ px: 3, py: 2.5, textAlign: "center" }}>
            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "0.82rem" }}>
              Or tap an item below to add it instantly:
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "center", mt: 1.5 }}>
              {inventoryProducts.slice(0, 8).map((product) => (
                <Chip
                  key={product.code}
                  label={product.name}
                  size="small"
                  onClick={() => { setIsScanning(false); void executeAddProduct(product.code); }}
                  sx={{ cursor: "pointer", fontSize: "0.72rem", color: "#5eead4", borderColor: "rgba(20,184,166,0.4)", backgroundColor: "rgba(20,184,166,0.1)" }}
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
                background: "linear-gradient(135deg, rgba(52,211,153,0.2), rgba(20,184,166,0.2))",
                border: "2px solid rgba(52,211,153,0.4)",
                mb: 2.5,
                animation: "pulseGlow 2s ease-in-out infinite",
              }}
            >
              <CheckCircleRoundedIcon sx={{ fontSize: 54, color: "#34d399" }} />
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>Payment Successful!</Typography>
            <Typography color="text.secondary">Your exit QR is ready. Show it at the gate.</Typography>
          </Box>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2.5}>
                {/* Order info */}
                <Box sx={{ p: 2, borderRadius: "12px", background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.15)" }}>
                  <Typography sx={{ fontWeight: 800, color: "#6ee7b7", fontFamily: "monospace", fontSize: "1.05rem" }}>
                    {receipt.orderNumber}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                    {new Date(receipt.createdAt).toLocaleString()}
                  </Typography>
                </Box>

                {/* Items */}
                <Stack spacing={0.75}>
                  {receipt.items.map((item) => (
                    <Box key={item.code} sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" color="text.secondary">{item.name} × {item.quantity}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>Rs. {(item.price * item.quantity).toFixed(2)}</Typography>
                    </Box>
                  ))}
                </Stack>

                <Divider />

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography sx={{ fontWeight: 700 }}>Total Paid</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900, background: "linear-gradient(135deg, #5eead4, #0ea5e9)", backgroundClip: "text", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    Rs. {receipt.total.toFixed(2)}
                  </Typography>
                </Box>

                <Divider />

                {/* QR Code */}
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <Box className="qr-glow-container animate-fade-in-up">
                    <QRCodeSVG value={receipt.exitToken} size={200} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", maxWidth: 280, fontSize: "0.8rem" }}>
                    Show this QR to the guard at the exit gate. It will be deactivated after verification.
                  </Typography>
                </Box>

                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => { setReceipt(null); setSuccessVisible(false); setMessage(null); }}
                  sx={{ py: 1.5 }}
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
          <Card className="animate-fade-in-up" sx={{ mb: 2 }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack spacing={2}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "12px", background: "rgba(20,184,166,0.1)", border: "1px solid rgba(20,184,166,0.2)" }}>
                    <QrCodeScannerRoundedIcon sx={{ fontSize: 20, color: "#5eead4" }} />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h5">Add Items</Typography>
                    <Typography variant="body2" color="text.secondary">Type a SKU or tap the camera to scan</Typography>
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
                      flex: 1, px: 2, py: 1.5,
                      background: "rgba(15,23,42,0.6)",
                      border: "1px solid rgba(148,163,184,0.15)",
                      borderRadius: "12px",
                      color: "#f1f5f9", fontSize: "0.9rem",
                      outline: "none",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                      fontFamily: "inherit",
                      "&:focus": {
                        borderColor: "#14b8a6",
                        boxShadow: "0 0 0 3px rgba(20,184,166,0.15)",
                      },
                    }}
                  />
                  <Button variant="outlined" onClick={addProductByCode} disabled={loading} sx={{ px: 2.5, flexShrink: 0 }}>
                    Add
                  </Button>
                </Box>

                {/* Quick-add chips — live inventory */}
                <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                  {inventoryProducts.length === 0 ? (
                    <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem", fontStyle: "italic" }}>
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
                        icon={<LocalOfferRoundedIcon sx={{ fontSize: 13 }} />}
                        sx={{
                          fontSize: "0.7rem", cursor: "pointer",
                          transition: "all 0.15s ease",
                          "&:hover": { borderColor: "#14b8a6", backgroundColor: "rgba(20,184,166,0.08)" },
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
          <Card className="animate-fade-in-up" sx={{ animationDelay: "0.05s" }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "12px", background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)" }}>
                    <ShoppingCartCheckoutRoundedIcon sx={{ fontSize: 20, color: "#93bbfd" }} />
                  </Box>
                  <Typography variant="h5">Cart</Typography>
                </Box>
                {cart.length > 0 && (
                  <Chip label={`${itemCount} item${itemCount !== 1 ? "s" : ""}`} size="small" sx={{ background: "rgba(20,184,166,0.1)", color: "#5eead4", fontWeight: 700, fontSize: "0.72rem" }} />
                )}
              </Box>

              {cart.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <ShoppingCartCheckoutRoundedIcon sx={{ fontSize: 48, color: "rgba(148,163,184,0.2)", mb: 1 }} />
                  <Typography color="text.secondary" sx={{ fontSize: "0.88rem" }}>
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
                        p: 1.5, borderRadius: "14px",
                        transition: "background 0.15s",
                        "&:hover": { background: "rgba(255,255,255,0.025)" },
                        animationDelay: `${index * 0.04}s`,
                        borderBottom: index < cart.length - 1 ? "1px solid rgba(148,163,184,0.06)" : "none",
                      }}
                    >
                      {/* Image / placeholder */}
                      <Box
                        sx={{
                          width: 60, height: 60, borderRadius: "12px",
                          overflow: "hidden", border: "1px solid rgba(148,163,184,0.1)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          background: item.image ? "transparent" : "rgba(148,163,184,0.06)",
                          flexShrink: 0,
                        }}
                      >
                        {item.image ? (
                          <Image src={item.image} alt={item.name} width={60} height={60} style={{ objectFit: "cover" }} />
                        ) : (
                          <LocalOfferRoundedIcon sx={{ fontSize: 26, color: "rgba(148,163,184,0.25)" }} />
                        )}
                      </Box>

                      {/* Info */}
                      <Box sx={{ overflow: "hidden" }}>
                        <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</Typography>
                        <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem" }}>
                          Rs. {item.price.toFixed(2)} each
                        </Typography>
                        <Typography sx={{ color: "#5eead4", fontWeight: 700, fontSize: "0.8rem" }}>
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>

                      {/* Qty controls */}
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, background: "rgba(255,255,255,0.03)", borderRadius: "10px", border: "1px solid rgba(148,163,184,0.08)", p: 0.5 }}>
                        <IconButton size="small" onClick={() => updateQty(item.code, -1)}>
                          {item.quantity === 1 ? <DeleteOutlineRoundedIcon sx={{ fontSize: 16, color: "#fca5a5" }} /> : <RemoveRoundedIcon sx={{ fontSize: 16 }} />}
                        </IconButton>
                        <Typography sx={{ minWidth: 24, textAlign: "center", fontWeight: 800, fontSize: "0.9rem" }}>{item.quantity}</Typography>
                        <IconButton size="small" onClick={() => updateQty(item.code, 1)}>
                          <AddRoundedIcon sx={{ fontSize: 16 }} />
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
            background: "rgba(10,14,23,0.95)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderTop: "1px solid rgba(148,163,184,0.1)",
            px: { xs: 2, md: 3 }, py: 2,
          }}
        >
          <Box sx={{ maxWidth: "lg", mx: "auto", display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
                {itemCount} item{itemCount !== 1 ? "s" : ""} in cart
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900, lineHeight: 1.1,
                  background: "linear-gradient(135deg, #5eead4, #0ea5e9)",
                  backgroundClip: "text", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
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
                py: 1.75, px: 4, fontSize: "1rem", fontWeight: 800,
                background: "linear-gradient(135deg, #14b8a6 0%, #0ea5e9 100%)",
                boxShadow: "0 4px 24px rgba(20,184,166,0.45)",
                "&:hover": {
                  background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)",
                  boxShadow: "0 6px 32px rgba(20,184,166,0.6)",
                },
                borderRadius: "16px",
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
