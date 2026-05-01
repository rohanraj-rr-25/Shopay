"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

import { parseApiResponse } from "@/lib/api";
import type { OrderView, SessionUser } from "@/types";

type Props = { user: SessionUser };

export function AdminOrderHistoryPanel({ user: _user }: Props) {
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchOrders = useCallback(async (p: number, q: string, sd: string, ed: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(p), limit: "20" });
      if (q) params.set("search", q);
      if (sd) params.set("startDate", sd);
      if (ed) params.set("endDate", ed);
      const data = await parseApiResponse<{ orders: OrderView[]; total: number; page: number; totalPages: number }>(
        await fetch(`/api/orders?${params}`)
      );
      setOrders(data.orders);
      setTotal(data.total);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders(1, "", "", "");
  }, [fetchOrders]);

  const handleSearch = () => {
    void fetchOrders(1, search, startDate, endDate);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    void fetchOrders(newPage, search, startDate, endDate);
  };

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box
          sx={{
            display: "flex", alignItems: "center", justifyContent: "center",
            width: 44, height: 44, borderRadius: "14px",
            background: "rgba(96, 165, 250, 0.1)", border: "1px solid rgba(96, 165, 250, 0.2)",
          }}
        >
          <ReceiptLongRoundedIcon sx={{ fontSize: 22, color: "#93bbfd" }} />
        </Box>
        <Box>
          <Typography variant="h4">Order History</Typography>
          <Typography variant="body2" color="text.secondary">
            {total} total order{total !== 1 ? "s" : ""} in the system
          </Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Card>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ alignItems: "flex-end" }}>
            <TextField
              label="Search by email or order ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              size="small"
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              label="From date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ minWidth: 170 }}
            />
            <TextField
              label="To date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ minWidth: 170 }}
            />
            <Button
              variant="contained"
              onClick={handleSearch}
              startIcon={<SearchRoundedIcon />}
              sx={{ minWidth: 120, flexShrink: 0 }}
            >
              Search
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Error */}
      {error && <Alert severity="error">{error}</Alert>}

      {/* Orders list */}
      <Card>
        <CardContent sx={{ p: { xs: 1.5, md: 2.5 } }}>
          {loading ? (
            <Typography color="text.secondary" sx={{ p: 3, textAlign: "center" }}>
              Loading orders…
            </Typography>
          ) : orders.length === 0 ? (
            <Alert severity="info">No orders found matching your criteria.</Alert>
          ) : (
            <Stack spacing={0}>
              {/* Table header */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1.5fr 80px 100px 120px 100px 36px",
                  gap: 2, px: 2, py: 1.5,
                  borderBottom: "1px solid rgba(148,163,184,0.1)",
                }}
              >
                {["Order ID", "Customer", "Items", "Total", "Date", "Status", ""].map((h) => (
                  <Typography key={h} sx={{ fontSize: "0.72rem", fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </Typography>
                ))}
              </Box>

              {orders.map((order, idx) => (
                <Box key={order._id}>
                  <Box
                    onClick={() => setExpandedId(expandedId === order._id ? null : order._id)}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1.5fr 80px 100px 120px 100px 36px",
                      gap: 2, px: 2, py: 1.75,
                      cursor: "pointer",
                      transition: "background 0.15s",
                      "&:hover": { background: "rgba(255,255,255,0.025)" },
                      borderBottom: idx < orders.length - 1 ? "1px solid rgba(148,163,184,0.06)" : "none",
                    }}
                  >
                    <Typography sx={{ fontSize: "0.82rem", fontWeight: 700, color: "#5eead4", fontFamily: "monospace" }}>
                      {order.orderNumber}
                    </Typography>
                    <Box>
                      <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>{order.customerName}</Typography>
                      <Typography sx={{ fontSize: "0.72rem", color: "text.secondary" }}>{order.customerEmail}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: "0.82rem", color: "text.secondary" }}>
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    </Typography>
                    <Typography sx={{ fontSize: "0.85rem", fontWeight: 700, color: "#f1f5f9" }}>
                      Rs. {order.total.toFixed(2)}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <AccessTimeRoundedIcon sx={{ fontSize: 13, color: "text.secondary" }} />
                      <Typography sx={{ fontSize: "0.72rem", color: "text.secondary" }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Chip
                      icon={order.exitStatus === "verified" ? <VerifiedRoundedIcon sx={{ fontSize: 13 }} /> : undefined}
                      label={order.exitStatus === "verified" ? "Verified" : "Active"}
                      size="small"
                      sx={{
                        fontSize: "0.68rem", fontWeight: 700, height: 22,
                        backgroundColor: order.exitStatus === "verified"
                          ? "rgba(52,211,153,0.12)"
                          : "rgba(251,191,36,0.12)",
                        color: order.exitStatus === "verified" ? "#6ee7b7" : "#fcd34d",
                        border: `1px solid ${order.exitStatus === "verified" ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.3)"}`,
                      }}
                    />
                    <IconButton size="small" sx={{ color: "text.secondary" }}>
                      {expandedId === order._id ? <ExpandLessRoundedIcon sx={{ fontSize: 18 }} /> : <ExpandMoreRoundedIcon sx={{ fontSize: 18 }} />}
                    </IconButton>
                  </Box>

                  {/* Expanded item detail */}
                  <Collapse in={expandedId === order._id}>
                    <Box
                      sx={{
                        mx: 2, mb: 1.5, p: 2, borderRadius: "12px",
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(148,163,184,0.08)",
                      }}
                    >
                      <Stack spacing={1}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                          <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            Items
                          </Typography>
                          <Typography sx={{ fontSize: "0.72rem", color: "text.secondary" }}>
                            Payment: {order.paymentMethod}
                          </Typography>
                        </Box>
                        {order.items.map((item) => (
                          <Box key={item.code} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Box>
                              <Typography sx={{ fontSize: "0.83rem", fontWeight: 600 }}>{item.name}</Typography>
                              <Typography sx={{ fontSize: "0.72rem", color: "text.secondary" }}>{item.code} × {item.quantity}</Typography>
                            </Box>
                            <Typography sx={{ fontSize: "0.83rem", fontWeight: 700, color: "#5eead4" }}>
                              Rs. {(item.price * item.quantity).toFixed(2)}
                            </Typography>
                          </Box>
                        ))}
                        <Divider />
                        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                          <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                          <Typography sx={{ fontWeight: 800, color: "#5eead4" }}>Rs. {order.total.toFixed(2)}</Typography>
                        </Box>
                      </Stack>
                    </Box>
                  </Collapse>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 2 }}>
          <Tooltip title="Previous page">
            <span>
              <IconButton
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1 || loading}
                sx={{ border: "1px solid rgba(148,163,184,0.15)", borderRadius: "10px" }}
              >
                <ArrowBackRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </span>
          </Tooltip>
          <Typography variant="body2" color="text.secondary">
            Page {page} of {totalPages} · {total} orders
          </Typography>
          <Tooltip title="Next page">
            <span>
              <IconButton
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages || loading}
                sx={{ border: "1px solid rgba(148,163,184,0.15)", borderRadius: "10px" }}
              >
                <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      )}
    </Stack>
  );
}
