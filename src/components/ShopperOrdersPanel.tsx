"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";
import { QRCodeSVG } from "qrcode.react";

import { parseApiResponse } from "@/lib/api";
import type { OrderView, SessionUser } from "@/types";

type Props = { user: SessionUser };

export function ShopperOrdersPanel({ user: _user }: Props) {
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch("/api/orders/mine")
      .then((res) => parseApiResponse<{ orders: OrderView[] }>(res))
      .then((data) => setOrders(data.orders))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load orders."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box
          sx={{
            display: "flex", alignItems: "center", justifyContent: "center",
            width: 44, height: 44, borderRadius: "14px",
            background: "rgba(20, 184, 166, 0.1)", border: "1px solid rgba(20, 184, 166, 0.2)",
          }}
        >
          <ShoppingBagRoundedIcon sx={{ fontSize: 22, color: "#5eead4" }} />
        </Box>
        <Box>
          <Typography variant="h4">My Orders</Typography>
          <Typography variant="body2" color="text.secondary">
            Your complete purchase history, most recent first.
          </Typography>
        </Box>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Typography color="text.secondary" sx={{ textAlign: "center", py: 6 }}>Loading your orders…</Typography>
      ) : orders.length === 0 ? (
        <Alert severity="info">You haven&apos;t placed any orders yet. Start shopping!</Alert>
      ) : (
        <Stack spacing={2}>
          {orders.map((order) => (
            <Card key={order._id} className="animate-fade-in-up">
              <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Stack spacing={2}>
                  {/* Order header */}
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          display: "flex", alignItems: "center", justifyContent: "center",
                          width: 40, height: 40, borderRadius: "12px",
                          background: order.exitStatus === "verified"
                            ? "rgba(52,211,153,0.1)" : "rgba(251,191,36,0.1)",
                          border: `1px solid ${order.exitStatus === "verified"
                            ? "rgba(52,211,153,0.25)" : "rgba(251,191,36,0.25)"}`,
                        }}
                      >
                        {order.exitStatus === "verified"
                          ? <VerifiedRoundedIcon sx={{ fontSize: 20, color: "#6ee7b7" }} />
                          : <ReceiptLongRoundedIcon sx={{ fontSize: 20, color: "#fcd34d" }} />}
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#5eead4", fontFamily: "monospace" }}>
                          {order.orderNumber}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.75rem" }}>
                          {new Date(order.createdAt).toLocaleString()} · {order.paymentMethod}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Chip
                        icon={order.exitStatus === "verified" ? <VerifiedRoundedIcon sx={{ fontSize: 13 }} /> : undefined}
                        label={order.exitStatus === "verified" ? "Completed" : "Active"}
                        size="small"
                        sx={{
                          fontSize: "0.68rem", fontWeight: 700, height: 22,
                          backgroundColor: order.exitStatus === "verified"
                            ? "rgba(52,211,153,0.12)" : "rgba(251,191,36,0.12)",
                          color: order.exitStatus === "verified" ? "#6ee7b7" : "#fcd34d",
                          border: `1px solid ${order.exitStatus === "verified" ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.3)"}`,
                        }}
                      />
                    </Box>
                  </Box>

                  <Divider />

                  {/* Items */}
                  <Stack spacing={0.75}>
                    {order.items.map((item) => (
                      <Box key={item.code} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography sx={{ fontSize: "0.85rem", color: "text.secondary" }}>
                          {item.name} <span style={{ color: "#64748b" }}>× {item.quantity}</span>
                        </Typography>
                        <Typography sx={{ fontSize: "0.85rem", fontWeight: 600, color: "#f1f5f9" }}>
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  <Divider />

                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        background: "linear-gradient(135deg, #5eead4, #0ea5e9)",
                        backgroundClip: "text",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      Rs. {order.total.toFixed(2)}
                    </Typography>
                  </Box>

                  {/* QR code if active */}
                  {order.exitStatus === "active" && (
                    <Box
                      sx={{
                        display: "flex", flexDirection: "column", alignItems: "center",
                        gap: 1.5, p: 2.5, borderRadius: "16px",
                        background: "rgba(20,184,166,0.04)",
                        border: "1px solid rgba(20,184,166,0.15)",
                      }}
                    >
                      <Typography variant="body2" sx={{ color: "#5eead4", fontWeight: 700 }}>
                        Exit QR — Show at Gate
                      </Typography>
                      <Box className="qr-glow-container">
                        <QRCodeSVG value={order.exitToken} size={150} />
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", fontSize: "0.75rem" }}>
                        This QR will be deactivated once scanned by the guard.
                      </Typography>
                    </Box>
                  )}

                  {order.exitStatus === "verified" && order.exitVerifiedAt && (
                    <Alert severity="success" icon={<VerifiedRoundedIcon />}>
                      Verified at {new Date(order.exitVerifiedAt).toLocaleString()}
                    </Alert>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
