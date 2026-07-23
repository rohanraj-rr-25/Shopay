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
    <Box sx={{ minHeight: "100vh", bgcolor: "#ffffff", color: "#000000", position: "relative" }}>
      {/* Full-screen status flash overlay */}
      {statusFlash && (
        <Box
          sx={{
            position: "fixed", inset: 0, zIndex: 9999,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 3, px: 4,
            bgcolor: statusFlash === "verified" ? "#000000" : "#ffffff",
            color: statusFlash === "verified" ? "#ffffff" : "#000000",
            border: statusFlash === "verified" ? "none" : "6px solid #000000",
            animation: "fadeIn 0.2s ease",
          }}
        >
          {statusFlash === "verified" ? (
            <CheckCircleRoundedIcon sx={{ fontSize: 108, color: "#ffffff" }} />
          ) : (
            <CancelRoundedIcon sx={{ fontSize: 108, color: "#000000" }} />
          )}
          <Typography variant="h2" sx={{ color: statusFlash === "verified" ? "#ffffff" : "#000000", textAlign: "center", fontWeight: 900 }}>
            {statusFlash === "verified" ? "VERIFIED" : statusFlash === "already_used" ? "ALREADY USED" : "INVALID"}
          </Typography>
          <Typography sx={{ color: statusFlash === "verified" ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.85)", textAlign: "center", fontSize: "1.15rem", fontWeight: 700 }}>
            {statusFlash === "verified"
              ? "Exit QR has been verified and deactivated."
              : statusFlash === "already_used"
              ? "This QR code was already scanned and is no longer active."
              : "Could not verify this exit QR. Please try again."}
          </Typography>
          <Box sx={{ mt: 1, px: 4, py: 1.5, borderRadius: "8px", border: `2px solid ${statusFlash === "verified" ? "#ffffff" : "#000000"}` }}>
            <Typography sx={{ fontSize: "0.88rem", fontWeight: 700 }}>Dismissing automatically…</Typography>
          </Box>
        </Box>
      )}

      {/* Top bar */}
      <Box
        sx={{
          position: "sticky", top: 0, zIndex: 100,
          bgcolor: "#ffffff", borderBottom: "2px solid #000000",
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ display: "flex", alignItems: "center", py: 1.75, gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexGrow: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: "6px", bgcolor: "#000000", color: "#ffffff" }}>
                <StorefrontRoundedIcon sx={{ fontSize: 18, color: "#ffffff" }} />
              </Box>
              <Typography sx={{ fontWeight: 900, fontSize: "0.95rem" }}>Guard Station</Typography>
            </Box>
            <Chip
              label={user.name}
              size="small"
              sx={{ fontSize: "0.75rem", fontWeight: 800, color: "#000000", borderColor: "#000000", backgroundColor: "#ffffff" }}
              variant="outlined"
            />
            <IconButton size="small" onClick={handleLogout} title="Logout" sx={{ color: "#000000", border: "1.5px solid #000000" }}>
              <LogoutRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={3} sx={{ maxWidth: 640, mx: "auto" }}>
          {/* Header */}
          <Box sx={{ textAlign: "center" }}>
            <Box sx={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, borderRadius: "12px", bgcolor: "#000000", color: "#ffffff", mb: 2 }}>
              <ShieldRoundedIcon sx={{ fontSize: 36, color: "#ffffff" }} />
            </Box>
            <Typography variant="h3" sx={{ mb: 1, fontWeight: 900 }}>Guard Verification</Typography>
            <Typography sx={{ color: "rgba(0,0,0,0.75)", fontWeight: 600 }}>
              Scan or paste the exit QR token to verify a shopper&apos;s purchase.
            </Typography>
          </Box>

          {/* Token input card */}
          <Card sx={{ border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack spacing={2.5}>
                {/* Camera scanner */}
                {isScanning && (
                  <Box
                    sx={{
                      position: "relative", width: "100%", borderRadius: "10px",
                      overflow: "hidden", border: "2px solid #000000",
                      background: "#000000",
                    }}
                  >
                    <Scanner onScan={handleScan} />
                    <Box sx={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                      <Box className="scan-line" />
                      {["tl", "tr", "bl", "br"].map((pos) => (
                        <Box
                          key={pos}
                          sx={{
                            position: "absolute",
                            width: 28, height: 28,
                            ...(pos.includes("t") ? { top: 16 } : { bottom: 16 }),
                            ...(pos.includes("l") ? { left: 16 } : { right: 16 }),
                            borderColor: "#ffffff",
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
                        bgcolor: "#ffffff", color: "#000000",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.8)" },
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
                        border: "2px solid #000000",
                        borderRadius: "6px",
                        color: "#000000",
                        "&:hover": { bgcolor: "#000000", color: "#ffffff" },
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
                border: "2px solid #000000",
                boxShadow: "6px 6px 0px #000000",
                borderRadius: "10px",
                bgcolor: "#ffffff",
              }}
            >
              <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Stack spacing={2}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          display: "flex", alignItems: "center", justifyContent: "center",
                          width: 40, height: 40, borderRadius: "8px",
                          bgcolor: "#000000", color: "#ffffff",
                        }}
                      >
                        <ReceiptLongRoundedIcon sx={{ fontSize: 20, color: "#ffffff" }} />
                      </Box>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 900 }}>{order.orderNumber}</Typography>
                        <Typography variant="body2" sx={{ fontSize: "0.78rem", color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
                          {order.customerName} · {order.customerEmail}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      icon={order.exitStatus === "verified" ? <VerifiedRoundedIcon sx={{ fontSize: 16, color: "#000000" }} /> : undefined}
                      label={order.exitStatus === "active" ? "Active" : "Verified"}
                      size="small"
                      sx={{
                        fontWeight: 800, fontSize: "0.75rem",
                        backgroundColor: "#ffffff",
                        color: "#000000",
                        border: "1.5px solid #000000",
                      }}
                    />
                  </Box>

                  <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />

                  {/* Items */}
                  <Stack spacing={1}>
                    {order.items.map((item) => (
                      <Box
                        key={item.code}
                        sx={{
                          display: "flex", justifyContent: "space-between", alignItems: "center",
                          p: 1.5, borderRadius: "6px",
                          bgcolor: "#ffffff",
                          border: "1.5px solid #000000",
                        }}
                      >
                        <Box>
                          <Typography sx={{ fontWeight: 800, fontSize: "0.95rem" }}>{item.name} × {item.quantity}</Typography>
                          <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.7)", fontSize: "0.75rem", fontWeight: 600 }}>{item.code}</Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 900, fontSize: "0.95rem" }}>
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />

                  <Box
                    sx={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      p: 2, borderRadius: "8px",
                      bgcolor: "#ffffff", border: "2px solid #000000",
                    }}
                  >
                    <Typography sx={{ fontWeight: 800 }}>Total</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 900, color: "#000000" }}>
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
                      py: 1.5, fontSize: "1rem", fontWeight: 900,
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
