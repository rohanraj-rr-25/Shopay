"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import QrCodeScannerRoundedIcon from "@mui/icons-material/QrCodeScannerRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import ShoppingCartCheckoutRoundedIcon from "@mui/icons-material/ShoppingCartCheckoutRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { QRCodeSVG } from "qrcode.react";
import { Scanner, IDetectedBarcode } from "@yudiel/react-qr-scanner";

import { parseApiResponse } from "@/lib/api";
import type { CartItem, OrderView, ProductView, SessionUser } from "@/types";

type ShopperPanelProps = {
  user: SessionUser;
};

const paymentOptions = ["UPI", "Card", "Wallet"];

export function ShopperPanel({ user }: ShopperPanelProps) {
  const [code, setCode] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [receipt, setReceipt] = useState<OrderView | null>(null);
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const itemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const addProductByCode = async () => {
    if (!code.trim()) {
      setError("Enter a product QR or SKU before trying to add an item.");
      return;
    }
    await executeAddProduct(code.trim());
  };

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
            setError(`Only ${product.stock} units of ${product.name} are currently available.`);
            return current;
          }

          return current.map((item) =>
            item.code === product.code ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [...current, { ...product, quantity: 1 }];
      });

      setCode("");
      setMessage(`${product.name} added to cart.`);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "We could not add that product."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleScan = (detectedCodes: IDetectedBarcode[]) => {
    if (detectedCodes && detectedCodes.length > 0) {
      const scannedCode = detectedCodes[0].rawValue;
      setIsScanning(false);
      executeAddProduct(scannedCode);
    }
  };


  const updateQty = (productCode: string, delta: number) => {
    setError(null);
    setCart((current) => {
      const item = current.find((entry) => entry.code === productCode);

      if (!item) {
        setError("That cart item could not be found.");
        return current;
      }

      const nextQuantity = item.quantity + delta;

      if (nextQuantity > item.stock) {
        setError(`Only ${item.stock} units of ${item.name} are available.`);
        return current;
      }

      return current
        .map((entry) =>
          entry.code === productCode ? { ...entry, quantity: nextQuantity } : entry
        )
        .filter((entry) => entry.quantity > 0);
    });
  };

  const checkout = async () => {
    if (cart.length === 0) {
      setError("Add at least one item before checkout.");
      return;
    }

    if (!paymentMethod) {
      setError("Choose a payment method before checkout.");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const data = await parseApiResponse<{ order: OrderView }>(
        await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentMethod,
            items: cart.map((item) => ({
              productId: item._id,
              code: item.code,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
            })),
          }),
        })
      );

      setReceipt(data.order);
      setCart([]);
      setMessage("Payment captured and exit QR generated.");
    } catch (checkoutError) {
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : "Checkout failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid container spacing={3}>
      {/* Left column: Scan + Cart */}
      <Grid size={{ xs: 12, lg: 7 }}>
        {/* Scan card */}
        <Card className="animate-fade-in-up" sx={{ mb: 3 }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack spacing={2.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 40,
                    height: 40,
                    borderRadius: "12px",
                    background: "rgba(20, 184, 166, 0.1)",
                    border: "1px solid rgba(20, 184, 166, 0.2)",
                  }}
                >
                  <QrCodeScannerRoundedIcon sx={{ fontSize: 20, color: "#5eead4" }} />
                </Box>
                <Box>
                  <Typography variant="h5">Scan Items</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Paste a demo SKU code or scan a product barcode.
                  </Typography>
                </Box>
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Product QR / SKU"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Try SKU-APPLE or SKU-COFFEE"
                  error={Boolean(error) && !code.trim()}
                  fullWidth
                  onKeyDown={(e) => e.key === "Enter" && addProductByCode()}
                />
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="contained"
                    startIcon={<QrCodeScannerRoundedIcon />}
                    onClick={addProductByCode}
                    disabled={loading}
                    sx={{ minWidth: 100 }}
                  >
                    Add
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => setIsScanning(!isScanning)}
                    sx={{ minWidth: 50, px: 1 }}
                  >
                    {isScanning ? <CloseRoundedIcon /> : <CameraAltRoundedIcon />}
                  </Button>
                </Stack>
              </Stack>

              {isScanning && (
                <Box sx={{ width: "100%", maxWidth: 400, mx: "auto", overflow: "hidden", borderRadius: 4, border: "1px solid rgba(20, 184, 166, 0.2)" }}>
                  <Scanner onScan={handleScan} />
                </Box>
              )}


              {/* Quick chips */}
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {["SKU-APPLE", "SKU-MILK", "SKU-BREAD", "SKU-COFFEE", "SKU-CHOC", "SKU-WATER"].map((value) => (
                  <Chip
                    key={value}
                    label={value}
                    onClick={() => setCode(value)}
                    variant="outlined"
                    size="small"
                    icon={<LocalOfferRoundedIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      fontSize: "0.72rem",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        borderColor: "#14b8a6",
                        backgroundColor: "rgba(20, 184, 166, 0.08)",
                        boxShadow: "0 0 12px rgba(20, 184, 166, 0.15)",
                      },
                    }}
                  />
                ))}
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Cart card */}
        <Card className="animate-fade-in-up" sx={{ animationDelay: "0.1s" }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack spacing={2.5}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 40,
                      height: 40,
                      borderRadius: "12px",
                      background: "rgba(96, 165, 250, 0.1)",
                      border: "1px solid rgba(96, 165, 250, 0.2)",
                    }}
                  >
                    <ShoppingCartCheckoutRoundedIcon sx={{ fontSize: 20, color: "#93bbfd" }} />
                  </Box>
                  <Typography variant="h5">Cart</Typography>
                </Box>
                {cart.length > 0 && (
                  <Chip
                    label={`${itemCount} item${itemCount !== 1 ? "s" : ""}`}
                    size="small"
                    sx={{
                      background: "rgba(20, 184, 166, 0.1)",
                      color: "#5eead4",
                      fontWeight: 600,
                      fontSize: "0.72rem",
                    }}
                  />
                )}
              </Box>

              {cart.length === 0 ? (
                <Alert severity="info">No items scanned yet. Add products using the SKU codes above.</Alert>
              ) : (
                <Stack spacing={0}>
                  {cart.map((item, index) => (
                    <Box
                      key={item.code}
                      className="animate-slide-in"
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "72px 1fr auto",
                        gap: 2,
                        alignItems: "center",
                        p: 1.5,
                        borderRadius: "14px",
                        transition: "background 0.2s ease",
                        "&:hover": {
                          background: "rgba(255, 255, 255, 0.02)",
                        },
                        animationDelay: `${index * 0.05}s`,
                        borderBottom: index < cart.length - 1 ? "1px solid rgba(148, 163, 184, 0.06)" : "none",
                      }}
                    >
                      <Box
                        sx={{
                          position: "relative",
                          width: 72,
                          height: 72,
                          borderRadius: "12px",
                          overflow: "hidden",
                          border: "1px solid rgba(148, 163, 184, 0.1)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: item.image ? "transparent" : "rgba(148, 163, 184, 0.06)",
                        }}
                      >
                        {item.image ? (
                          <Image src={item.image} alt={item.name} fill sizes="72px" style={{ objectFit: "cover" }} />
                        ) : (
                          <LocalOfferRoundedIcon sx={{ fontSize: 28, color: "rgba(148, 163, 184, 0.3)" }} />
                        )}
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "#f1f5f9" }}>
                          {item.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.78rem" }}>
                          {item.code} &middot; Rs. {item.price.toFixed(2)} each
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#5eead4", fontWeight: 600, fontSize: "0.78rem", mt: 0.5 }}>
                          Subtotal: Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 0.5,
                          alignItems: "center",
                          background: "rgba(255, 255, 255, 0.03)",
                          borderRadius: "10px",
                          border: "1px solid rgba(148, 163, 184, 0.08)",
                          p: 0.5,
                        }}
                      >
                        <IconButton size="small" onClick={() => updateQty(item.code, -1)}>
                          <RemoveRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                        <Typography
                          sx={{
                            minWidth: 28,
                            textAlign: "center",
                            fontWeight: 700,
                            fontSize: "0.9rem",
                          }}
                        >
                          {item.quantity}
                        </Typography>
                        <IconButton size="small" onClick={() => updateQty(item.code, 1)}>
                          <AddRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* Right column: Payment + Receipt */}
      <Grid size={{ xs: 12, lg: 5 }}>
        {/* Payment card */}
        <Card className="animate-fade-in-up" sx={{ mb: 3, animationDelay: "0.15s" }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack spacing={2.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 40,
                    height: 40,
                    borderRadius: "12px",
                    background: "rgba(167, 139, 250, 0.1)",
                    border: "1px solid rgba(167, 139, 250, 0.2)",
                  }}
                >
                  <PaymentsRoundedIcon sx={{ fontSize: 20, color: "#c4b5fd" }} />
                </Box>
                <Typography variant="h5">Payment</Typography>
              </Box>

              <TextField
                select
                label="Payment method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                fullWidth
              >
                {paymentOptions.map((option) => (
                  <MenuItem value={option} key={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>

              <Divider />

              {/* Total */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  p: 2,
                  borderRadius: "14px",
                  background: "rgba(20, 184, 166, 0.06)",
                  border: "1px solid rgba(20, 184, 166, 0.12)",
                }}
              >
                <Typography sx={{ color: "text.secondary", fontWeight: 600 }}>Total</Typography>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    background: "linear-gradient(135deg, #5eead4, #0ea5e9)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Rs. {total.toFixed(2)}
                </Typography>
              </Box>

              <Button
                variant="contained"
                size="large"
                startIcon={<PaymentsRoundedIcon />}
                disabled={cart.length === 0 || loading}
                onClick={checkout}
                sx={{
                  py: 1.5,
                  fontSize: "1rem",
                }}
              >
                {loading ? "Processing…" : "Pay Now"}
              </Button>

              <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.7 }}>
                Orders are only created after the backend accepts the configured payment mode and confirms inventory.
              </Typography>

              {message ? <Alert severity="success">{message}</Alert> : null}
              {error ? <Alert severity="error">{error}</Alert> : null}
            </Stack>
          </CardContent>
        </Card>

        {/* Receipt card */}
        <Card className="animate-fade-in-up" sx={{ animationDelay: "0.2s" }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack spacing={2.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 40,
                    height: 40,
                    borderRadius: "12px",
                    background: "rgba(251, 191, 36, 0.1)",
                    border: "1px solid rgba(251, 191, 36, 0.2)",
                  }}
                >
                  <ReceiptLongRoundedIcon sx={{ fontSize: 20, color: "#fcd34d" }} />
                </Box>
                <Typography variant="h5">Receipt & Exit QR</Typography>
              </Box>

              {!receipt ? (
                <Alert severity="info">Complete payment to generate the receipt and your exit QR code.</Alert>
              ) : (
                <Box className="animate-fade-in-up">
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: "14px",
                      background: "rgba(52, 211, 153, 0.06)",
                      border: "1px solid rgba(52, 211, 153, 0.15)",
                      mb: 2,
                    }}
                  >
                    <Typography sx={{ fontWeight: 700, color: "#6ee7b7", fontSize: "0.95rem" }}>
                      {receipt.orderNumber}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                      {new Date(receipt.createdAt).toLocaleString()}
                    </Typography>
                  </Box>

                  <Stack spacing={1} sx={{ mb: 2 }}>
                    {receipt.items.map((item) => (
                      <Box key={item.code} sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {item.name} × {item.quantity}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#f1f5f9", fontWeight: 600 }}>
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  <Divider sx={{ mb: 2 }} />

                  {/* QR Code with glow */}
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Box className="qr-glow-container animate-fade-in-up">
                      <QRCodeSVG value={receipt.exitToken} size={180} />
                    </Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ textAlign: "center", maxWidth: 280 }}
                    >
                      Show this QR to the guard at the exit gate. It will be deactivated after verification.
                    </Typography>
                  </Box>
                </Box>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
