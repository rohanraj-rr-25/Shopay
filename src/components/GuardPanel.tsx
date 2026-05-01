"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import { Scanner, type IDetectedBarcode } from "@yudiel/react-qr-scanner";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

import { parseApiResponse } from "@/lib/api";
import { clearStoredUser } from "@/lib/client-session";
import type { OrderView, SessionUser } from "@/types";

type GuardPanelProps = { user: SessionUser };

type StatusFlash = "verified" | "already_used" | "invalid" | null;

export function GuardPanel({ user }: GuardPanelProps) {
  const [token, setToken] = useState("");
  const [order, setOrder] = useState<OrderView | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [statusFlash, setStatusFlash] = useState<StatusFlash>(null);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await signOut({ redirect: false });
    } finally {
      clearStoredUser();
      router.push("/guard/login");
    }
  };

  // Auto-dismiss status flash after 3s
  useEffect(() => {
    if (!statusFlash) return;
    const timer = setTimeout(() => setStatusFlash(null), 3000);
    return () => clearTimeout(timer);
  }, [statusFlash]);

  const lookupOrder = async (t: string = token) => {
    if (!t.trim()) {
      setError("Paste or scan an exit token before fetching an order.");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const data = await parseApiResponse<{ order: OrderView }>(
        await fetch(`/api/orders/exit/${encodeURIComponent(t.trim())}`)
      );
      setOrder(data.order);
    } catch (lookupError) {
      setOrder(null);
      setError(lookupError instanceof Error ? lookupError.message : "We could not fetch that order.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOrder = async () => {
    if (!order) {
      setError("Load an order before trying to verify it.");
      return;
    }
    if (order.exitStatus === "verified") {
      setStatusFlash("already_used");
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
      setStatusFlash("verified");
    } catch (verifyError) {
      const msg = verifyError instanceof Error ? verifyError.message : "We could not verify this exit QR.";
      setError(msg);
      if (msg.includes("already been verified")) setStatusFlash("already_used");
      else setStatusFlash("invalid");
    } finally {
      setLoading(false);
    }
  };

  const handleScan = (detectedCodes: IDetectedBarcode[]) => {
    if (detectedCodes && detectedCodes.length > 0) {
      const scannedToken = detectedCodes[0].rawValue;
      setToken(scannedToken);
      setIsScanning(false);
      void lookupOrder(scannedToken);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", position: "relative" }}>
      {/* Full-screen status flash overlay */}
      {statusFlash && (
        <Box
          sx={{
            position: "fixed", inset: 0, zIndex: 9999,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 3, px: 4,
            background: statusFlash === "verified"
              ? "linear-gradient(135deg, rgba(4,120,87,0.97), rgba(5,150,105,0.97))"
              : "linear-gradient(135deg, rgba(127,29,29,0.97), rgba(185,28,28,0.97))",
            animation: "fadeIn 0.2s ease",
          }}
        >
          {statusFlash === "verified" ? (
            <CheckCircleRoundedIcon sx={{ fontSize: 96, color: "#6ee7b7" }} />
          ) : (
            <CancelRoundedIcon sx={{ fontSize: 96, color: "#fca5a5" }} />
          )}
          <Typography variant="h2" sx={{ color: "#fff", textAlign: "center", fontWeight: 900 }}>
            {statusFlash === "verified" ? "VERIFIED" : statusFlash === "already_used" ? "ALREADY USED" : "INVALID"}
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.75)", textAlign: "center", fontSize: "1.1rem" }}>
            {statusFlash === "verified"
              ? "Exit QR has been verified and deactivated."
              : statusFlash === "already_used"
              ? "This QR code was already scanned and is no longer active."
              : "Could not verify this exit QR. Please try again."}
          </Typography>
          <Box sx={{ mt: 1, px: 4, py: 1.5, borderRadius: "12px", background: "rgba(255,255,255,0.1)" }}>
            <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem" }}>Dismissing automatically…</Typography>
          </Box>
        </Box>
      )}

      {/* Top bar */}
      <Box
        sx={{
          position: "sticky", top: 0, zIndex: 100,
          background: "rgba(10,14,23,0.9)", backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(148,163,184,0.08)",
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ display: "flex", alignItems: "center", py: 1.75, gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexGrow: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "9px", background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)" }}>
                <StorefrontRoundedIcon sx={{ fontSize: 17, color: "#93bbfd" }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: "0.88rem" }}>Guard Station</Typography>
            </Box>
            <Chip
              label={user.name}
              size="small"
              sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#93bbfd", borderColor: "rgba(96,165,250,0.3)", backgroundColor: "rgba(96,165,250,0.08)" }}
              variant="outlined"
            />
            <IconButton size="small" onClick={handleLogout} title="Logout" sx={{ color: "#64748b", "&:hover": { color: "#fca5a5" } }}>
              <LogoutRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={3} sx={{ maxWidth: 640, mx: "auto" }}>
          {/* Header */}
          <Box sx={{ textAlign: "center" }}>
            <Box sx={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, borderRadius: "20px", background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)", mb: 2 }}>
              <ShieldRoundedIcon sx={{ fontSize: 32, color: "#93bbfd" }} />
            </Box>
            <Typography variant="h3" sx={{ mb: 1 }}>Guard Verification</Typography>
            <Typography color="text.secondary">
              Scan or paste the exit QR token to verify a shopper&apos;s purchase.
            </Typography>
          </Box>

          {/* Token input card */}
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack spacing={2.5}>
                {/* Camera scanner */}
                {isScanning && (
                  <Box
                    sx={{
                      position: "relative", width: "100%", borderRadius: "20px",
                      overflow: "hidden", border: "1px solid rgba(96,165,250,0.25)",
                      background: "#000",
                    }}
                  >
                    <Scanner onScan={handleScan} />
                    {/* Scan overlay corners */}
                    <Box sx={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                      {/* Animated scan line */}
                      <Box className="scan-line" />
                      {/* Corner guides */}
                      {["tl", "tr", "bl", "br"].map((pos) => (
                        <Box
                          key={pos}
                          sx={{
                            position: "absolute",
                            width: 28, height: 28,
                            ...(pos.includes("t") ? { top: 16 } : { bottom: 16 }),
                            ...(pos.includes("l") ? { left: 16 } : { right: 16 }),
                            borderColor: "#93bbfd",
                            borderStyle: "solid",
                            borderTopWidth: pos.includes("t") ? 3 : 0,
                            borderBottomWidth: pos.includes("b") ? 3 : 0,
                            borderLeftWidth: pos.includes("l") ? 3 : 0,
                            borderRightWidth: pos.includes("r") ? 3 : 0,
                            borderRadius: pos === "tl" ? "6px 0 0 0" : pos === "tr" ? "0 6px 0 0" : pos === "bl" ? "0 0 0 6px" : "0 0 6px 0",
                          }}
                        />
                      ))}
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => setIsScanning(false)}
                      sx={{
                        position: "absolute", top: 8, right: 8, zIndex: 10,
                        background: "rgba(0,0,0,0.5)", color: "#fff",
                        "&:hover": { background: "rgba(0,0,0,0.7)" },
                      }}
                    >
                      <CloseRoundedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>
                )}

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: "flex-end" }}>
                  <TextField
                    label="Exit token"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste the QR value from the shopper receipt"
                    error={Boolean(error) && !token.trim()}
                    fullWidth
                    size="medium"
                    onKeyDown={(e) => e.key === "Enter" && void lookupOrder()}
                  />
                  <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                    <Button
                      variant="contained"
                      onClick={() => void lookupOrder()}
                      disabled={!token || loading}
                      startIcon={<SearchRoundedIcon />}
                      sx={{ minWidth: 130 }}
                    >
                      {loading ? "Searching…" : "Fetch Order"}
                    </Button>
                    <IconButton
                      onClick={() => setIsScanning(!isScanning)}
                      title={isScanning ? "Close camera" : "Scan QR with camera"}
                      sx={{
                        border: "1px solid rgba(96,165,250,0.3)",
                        borderRadius: "12px",
                        color: isScanning ? "#fca5a5" : "#93bbfd",
                        "&:hover": { background: "rgba(96,165,250,0.08)" },
                      }}
                    >
                      {isScanning ? <CloseRoundedIcon /> : <CameraAltRoundedIcon />}
                    </IconButton>
                  </Stack>
                </Stack>

                {error ? <Alert severity="error">{error}</Alert> : null}
                {message ? <Alert severity="success">{message}</Alert> : null}
              </Stack>
            </CardContent>
          </Card>

          {/* Order details */}
          {order ? (
            <Card
              sx={{
                borderColor: order.exitStatus === "active" ? "rgba(251,191,36,0.2)" : "rgba(52,211,153,0.2)",
                background: order.exitStatus === "active" ? "rgba(251,191,36,0.04)" : "rgba(52,211,153,0.04)",
              }}
            >
              <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Stack spacing={2}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          display: "flex", alignItems: "center", justifyContent: "center",
                          width: 40, height: 40, borderRadius: "12px",
                          background: order.exitStatus === "active" ? "rgba(251,191,36,0.1)" : "rgba(52,211,153,0.1)",
                          border: `1px solid ${order.exitStatus === "active" ? "rgba(251,191,36,0.25)" : "rgba(52,211,153,0.25)"}`,
                        }}
                      >
                        <ReceiptLongRoundedIcon sx={{ fontSize: 20, color: order.exitStatus === "active" ? "#fcd34d" : "#6ee7b7" }} />
                      </Box>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>{order.orderNumber}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                          {order.customerName} · {order.customerEmail}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      icon={order.exitStatus === "verified" ? <VerifiedRoundedIcon sx={{ fontSize: 16 }} /> : undefined}
                      label={order.exitStatus === "active" ? "Active" : "Verified"}
                      size="small"
                      sx={{
                        fontWeight: 700, fontSize: "0.72rem",
                        backgroundColor: order.exitStatus === "active" ? "rgba(251,191,36,0.12)" : "rgba(52,211,153,0.12)",
                        color: order.exitStatus === "active" ? "#fcd34d" : "#6ee7b7",
                        border: `1px solid ${order.exitStatus === "active" ? "rgba(251,191,36,0.3)" : "rgba(52,211,153,0.3)"}`,
                      }}
                    />
                  </Box>

                  <Divider />

                  {/* Items */}
                  <Stack spacing={1}>
                    {order.items.map((item) => (
                      <Box
                        key={item.code}
                        sx={{
                          display: "flex", justifyContent: "space-between", alignItems: "center",
                          p: 1.5, borderRadius: "10px",
                          background: "rgba(255,255,255,0.02)",
                          border: "1px solid rgba(148,163,184,0.06)",
                        }}
                      >
                        <Box>
                          <Typography sx={{ fontWeight: 700, fontSize: "1rem" }}>{item.name} × {item.quantity}</Typography>
                          <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem" }}>{item.code}</Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 700, fontSize: "0.95rem" }}>
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  <Divider />

                  <Box
                    sx={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      p: 2, borderRadius: "14px",
                      background: "rgba(20,184,166,0.06)", border: "1px solid rgba(20,184,166,0.12)",
                    }}
                  >
                    <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        background: "linear-gradient(135deg, #5eead4, #0ea5e9)",
                        backgroundClip: "text", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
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
                      py: 1.75, fontSize: "1rem", fontWeight: 800,
                      background: order.exitStatus === "verified"
                        ? "rgba(52,211,153,0.15)"
                        : "linear-gradient(135deg, #3b82f6, #6366f1)",
                      boxShadow: order.exitStatus === "verified" ? "none" : "0 4px 20px rgba(59,130,246,0.4)",
                      "&:hover": {
                        background: order.exitStatus === "verified"
                          ? "rgba(52,211,153,0.15)"
                          : "linear-gradient(135deg, #2563eb, #4f46e5)",
                        boxShadow: order.exitStatus === "verified" ? "none" : "0 6px 28px rgba(59,130,246,0.5)",
                      },
                    }}
                  >
                    {order.exitStatus === "verified" ? "Already Verified ✓" : loading ? "Verifying…" : "Mark as Verified"}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ) : null}
        </Stack>
      </Container>
    </Box>
  );
}
