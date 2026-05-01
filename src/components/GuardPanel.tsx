"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";

import { parseApiResponse } from "@/lib/api";
import type { OrderView, SessionUser } from "@/types";

type GuardPanelProps = {
  user: SessionUser;
};

export function GuardPanel({ user }: GuardPanelProps) {
  const [token, setToken] = useState("");
  const [order, setOrder] = useState<OrderView | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const lookupOrder = async () => {
    if (!token.trim()) {
      setError("Paste or scan an exit token before fetching an order.");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const data = await parseApiResponse<{ order: OrderView }>(
        await fetch(`/api/orders/exit/${encodeURIComponent(token.trim())}`)
      );
      setOrder(data.order);
    } catch (lookupError) {
      setOrder(null);
      setError(
        lookupError instanceof Error ? lookupError.message : "We could not fetch that order."
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyOrder = async () => {
    if (!order) {
      setError("Load an order before trying to verify it.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await parseApiResponse<{ order: OrderView }>(
        await fetch(`/api/orders/${order._id}/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guardEmail: user.email }),
        })
      );

      setOrder(data.order);
      setMessage("Exit QR verified and deactivated.");
    } catch (verifyError) {
      setError(
        verifyError instanceof Error
          ? verifyError.message
          : "We could not verify this exit QR."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 800, mx: "auto" }}>
      {/* Token input card */}
      <Card className="animate-fade-in-up">
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Stack spacing={2.5}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 44,
                  height: 44,
                  borderRadius: "14px",
                  background: "rgba(96, 165, 250, 0.1)",
                  border: "1px solid rgba(96, 165, 250, 0.2)",
                }}
              >
                <ShieldRoundedIcon sx={{ fontSize: 22, color: "#93bbfd" }} />
              </Box>
              <Box>
                <Typography variant="h5">Guard Verification</Typography>
                <Typography variant="body2" color="text.secondary">
                  Scan or paste the exit QR token, compare the visible items, then confirm.
                </Typography>
              </Box>
            </Box>

            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <TextField
                label="Exit token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste the QR value from the shopper receipt"
                error={Boolean(error) && !token.trim()}
                fullWidth
                onKeyDown={(e) => e.key === "Enter" && lookupOrder()}
              />
              <Button
                variant="contained"
                onClick={lookupOrder}
                disabled={!token || loading}
                startIcon={<SearchRoundedIcon />}
                sx={{ minWidth: 160 }}
              >
                {loading ? "Searching…" : "Fetch Order"}
              </Button>
            </Stack>

            {error ? <Alert severity="error">{error}</Alert> : null}
            {message ? <Alert severity="success">{message}</Alert> : null}
          </Stack>
        </CardContent>
      </Card>

      {/* Order details card */}
      {order ? (
        <Card
          className="animate-fade-in-up"
          sx={{
            borderColor: order.exitStatus === "active"
              ? "rgba(251, 191, 36, 0.2)"
              : "rgba(52, 211, 153, 0.2)",
            background: order.exitStatus === "active"
              ? "rgba(251, 191, 36, 0.04)"
              : "rgba(52, 211, 153, 0.04)",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Stack spacing={2}>
              {/* Header row */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 40,
                      height: 40,
                      borderRadius: "12px",
                      background: order.exitStatus === "active"
                        ? "rgba(251, 191, 36, 0.1)"
                        : "rgba(52, 211, 153, 0.1)",
                      border: `1px solid ${order.exitStatus === "active"
                        ? "rgba(251, 191, 36, 0.25)"
                        : "rgba(52, 211, 153, 0.25)"}`,
                    }}
                  >
                    <ReceiptLongRoundedIcon
                      sx={{
                        fontSize: 20,
                        color: order.exitStatus === "active" ? "#fcd34d" : "#6ee7b7",
                      }}
                    />
                  </Box>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {order.orderNumber}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                      {order.customerName} &middot; {order.customerEmail}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  icon={
                    order.exitStatus === "verified"
                      ? <VerifiedRoundedIcon sx={{ fontSize: 16 }} />
                      : undefined
                  }
                  label={order.exitStatus === "active" ? "Active" : "Verified"}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: "0.03em",
                    backgroundColor: order.exitStatus === "active"
                      ? "rgba(251, 191, 36, 0.12)"
                      : "rgba(52, 211, 153, 0.12)",
                    color: order.exitStatus === "active" ? "#fcd34d" : "#6ee7b7",
                    borderColor: order.exitStatus === "active"
                      ? "rgba(251, 191, 36, 0.3)"
                      : "rgba(52, 211, 153, 0.3)",
                    border: "1px solid",
                  }}
                />
              </Box>

              <Divider />

              {/* Items checklist */}
              <Stack spacing={1}>
                {order.items.map((item) => (
                  <Box
                    key={item.code}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: 1.5,
                      borderRadius: "10px",
                      background: "rgba(255, 255, 255, 0.02)",
                      border: "1px solid rgba(148, 163, 184, 0.06)",
                    }}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 600, fontSize: "0.88rem" }}>
                        {item.name} × {item.quantity}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem" }}>
                        {item.code}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 600, fontSize: "0.88rem", color: "#f1f5f9" }}>
                      Rs. {(item.price * item.quantity).toFixed(2)}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Divider />

              {/* Total + Verify */}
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

              <Button
                variant="contained"
                size="large"
                startIcon={<VerifiedRoundedIcon />}
                onClick={verifyOrder}
                disabled={order.exitStatus === "verified" || loading}
                sx={{
                  py: 1.5,
                  background: order.exitStatus === "verified"
                    ? "rgba(52, 211, 153, 0.15)"
                    : undefined,
                }}
              >
                {order.exitStatus === "verified" ? "Already Verified" : loading ? "Verifying…" : "Mark as Verified"}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : null}
    </Stack>
  );
}
