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
            width: 44, height: 44, borderRadius: "8px",
            bgcolor: "#000000", color: "#ffffff",
          }}
        >
          <ShoppingBagRoundedIcon sx={{ fontSize: 22, color: "#ffffff" }} />
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>My Orders</Typography>
          <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.7)", fontWeight: 500 }}>
            Your complete purchase history, most recent first.
          </Typography>
        </Box>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Typography color="text.secondary" sx={{ textAlign: "center", py: 6, fontWeight: 600 }}>Loading your orders…</Typography>
      ) : orders.length === 0 ? (
        <Alert severity="info">You haven&apos;t placed any orders yet. Start shopping!</Alert>
      ) : (
        <Stack spacing={2}>
          {orders.map((order) => (
            <Card key={order._id} className="animate-fade-in-up" sx={{ border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
              <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Stack spacing={2}>
                  {/* Order header */}
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          display: "flex", alignItems: "center", justifyContent: "center",
                          width: 40, height: 40, borderRadius: "8px",
                          bgcolor: "#000000", color: "#ffffff",
                          border: "1.5px solid #000000",
                        }}
                      >
                        {order.exitStatus === "verified"
                          ? <VerifiedRoundedIcon sx={{ fontSize: 20, color: "#ffffff" }} />
                          : <ReceiptLongRoundedIcon sx={{ fontSize: 20, color: "#ffffff" }} />}
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 900, fontSize: "1rem", color: "#000000", fontFamily: "monospace" }}>
                          {order.orderNumber}
                        </Typography>
                        <Typography variant="body2" sx={{ fontSize: "0.78rem", color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
                          {new Date(order.createdAt).toLocaleString()} · {order.paymentMethod}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Chip
                        icon={order.exitStatus === "verified" ? <VerifiedRoundedIcon sx={{ fontSize: 13, color: "#000000" }} /> : undefined}
                        label={order.exitStatus === "verified" ? "Completed" : "Active"}
                        size="small"
                        sx={{
                          fontSize: "0.72rem", fontWeight: 800, height: 24,
                          backgroundColor: "#ffffff",
                          color: "#000000",
                          border: "1.5px solid #000000",
                        }}
                      />
                    </Box>
                  </Box>

                  <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />

                  {/* Items */}
                  <Stack spacing={0.75}>
                    {order.items.map((item) => (
                      <Box key={item.code} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography sx={{ fontSize: "0.85rem", color: "rgba(0,0,0,0.8)", fontWeight: 600 }}>
                          {item.name} <span style={{ color: "rgba(0,0,0,0.5)" }}>× {item.quantity}</span>
                        </Typography>
                        <Typography sx={{ fontSize: "0.85rem", fontWeight: 800, color: "#000000" }}>
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />

                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontWeight: 800 }}>Total</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, color: "#000000" }}>
                      Rs. {order.total.toFixed(2)}
                    </Typography>
                  </Box>

                  {/* QR code if active */}
                  {order.exitStatus === "active" && (
                    <Box
                      sx={{
                        display: "flex", flexDirection: "column", alignItems: "center",
                        gap: 1.5, p: 2.5, borderRadius: "10px",
                        bgcolor: "#ffffff",
                        border: "2px solid #000000",
                      }}
                    >
                      <Typography variant="body2" sx={{ color: "#000000", fontWeight: 900 }}>
                        Exit QR — Show at Gate
                      </Typography>
                      <Box sx={{ p: 1.5, bgcolor: "#ffffff", border: "1.5px solid #000000", borderRadius: "8px" }}>
                        <QRCodeSVG value={order.exitToken} size={150} />
                      </Box>
                      <Typography variant="body2" sx={{ textAlign: "center", fontSize: "0.75rem", color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
                        This QR will be deactivated once scanned by the guard.
                      </Typography>
                    </Box>
                  )}

                  {order.exitStatus === "verified" && order.exitVerifiedAt && (
                    <Alert severity="success" icon={<VerifiedRoundedIcon sx={{ color: "#000000" }} />}>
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
