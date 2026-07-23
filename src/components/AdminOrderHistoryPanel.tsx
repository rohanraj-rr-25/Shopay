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
            width: 44, height: 44, borderRadius: "8px",
            bgcolor: "#000000", color: "#ffffff",
          }}
        >
          <ReceiptLongRoundedIcon sx={{ fontSize: 22, color: "#ffffff" }} />
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>Order History</Typography>
          <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
            {total} total order{total !== 1 ? "s" : ""} in the system
          </Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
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
                      <SearchRoundedIcon sx={{ fontSize: 18, color: "#000000" }} />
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
      <Card sx={{ border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
        <CardContent sx={{ p: { xs: 1.5, md: 2.5 } }}>
          {loading ? (
            <Typography sx={{ p: 3, textAlign: "center", fontWeight: 700 }}>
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
                  borderBottom: "2px solid #000000",
                }}
              >
                {["Order ID", "Customer", "Items", "Total", "Date", "Status", ""].map((h) => (
                  <Typography key={h} sx={{ fontSize: "0.75rem", fontWeight: 900, color: "#000000", textTransform: "uppercase", letterSpacing: "0.05em" }}>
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
                      borderBottom: idx < orders.length - 1 ? "1.5px solid #000000" : "none",
                      "&:hover": { bgcolor: "rgba(0,0,0,0.04)" },
                    }}
                  >
                    <Typography sx={{ fontSize: "0.85rem", fontWeight: 900, color: "#000000", fontFamily: "monospace" }}>
                      {order.orderNumber}
                    </Typography>
                    <Box>
                      <Typography sx={{ fontSize: "0.85rem", fontWeight: 800 }}>{order.customerName}</Typography>
                      <Typography sx={{ fontSize: "0.75rem", color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>{order.customerEmail}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: "0.85rem", color: "rgba(0,0,0,0.75)", fontWeight: 600 }}>
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    </Typography>
                    <Typography sx={{ fontSize: "0.9rem", fontWeight: 900, color: "#000000" }}>
                      Rs. {order.total.toFixed(2)}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <AccessTimeRoundedIcon sx={{ fontSize: 14, color: "#000000" }} />
                      <Typography sx={{ fontSize: "0.75rem", color: "rgba(0,0,0,0.8)", fontWeight: 600 }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Chip
                      icon={order.exitStatus === "verified" ? <VerifiedRoundedIcon sx={{ fontSize: 13, color: "#000000" }} /> : undefined}
                      label={order.exitStatus === "verified" ? "Verified" : "Active"}
                      size="small"
                      sx={{
                        fontSize: "0.72rem", fontWeight: 800, height: 24,
                        backgroundColor: "#ffffff",
                        color: "#000000",
                        border: "1.5px solid #000000",
                      }}
                    />
                    <IconButton size="small" sx={{ color: "#000000" }}>
                      {expandedId === order._id ? <ExpandLessRoundedIcon sx={{ fontSize: 18 }} /> : <ExpandMoreRoundedIcon sx={{ fontSize: 18 }} />}
                    </IconButton>
                  </Box>

                  {/* Expanded item detail */}
                  <Collapse in={expandedId === order._id}>
                    <Box
                      sx={{
                        mx: 2, mb: 1.5, p: 2, borderRadius: "6px",
                        bgcolor: "#ffffff",
                        border: "1.5px solid #000000",
                      }}
                    >
                      <Stack spacing={1}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                          <Typography sx={{ fontSize: "0.75rem", fontWeight: 900, color: "#000000", textTransform: "uppercase" }}>
                            Items
                          </Typography>
                          <Typography sx={{ fontSize: "0.75rem", fontWeight: 700, color: "rgba(0,0,0,0.7)" }}>
                            Payment: {order.paymentMethod}
                          </Typography>
                        </Box>
                        {order.items.map((item) => (
                          <Box key={item.code} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Box>
                              <Typography sx={{ fontSize: "0.85rem", fontWeight: 800 }}>{item.name}</Typography>
                              <Typography sx={{ fontSize: "0.75rem", color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>{item.code} × {item.quantity}</Typography>
                            </Box>
                            <Typography sx={{ fontSize: "0.85rem", fontWeight: 900, color: "#000000" }}>
                              Rs. {(item.price * item.quantity).toFixed(2)}
                            </Typography>
                          </Box>
                        ))}
                        <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />
                        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                          <Typography sx={{ fontWeight: 800 }}>Total</Typography>
                          <Typography sx={{ fontWeight: 900, color: "#000000" }}>Rs. {order.total.toFixed(2)}</Typography>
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
                sx={{ border: "2px solid #000000", borderRadius: "6px", color: "#000000" }}
              >
                <ArrowBackRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </span>
          </Tooltip>
          <Typography variant="body2" sx={{ fontWeight: 700, color: "#000000" }}>
            Page {page} of {totalPages} · {total} orders
          </Typography>
          <Tooltip title="Next page">
            <span>
              <IconButton
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages || loading}
                sx={{ border: "2px solid #000000", borderRadius: "6px", color: "#000000" }}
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
