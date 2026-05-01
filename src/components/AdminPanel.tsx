"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";
import QrCodeRoundedIcon from "@mui/icons-material/QrCodeRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import InventoryRoundedIcon from "@mui/icons-material/InventoryRounded";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import LocalPrintshopRoundedIcon from "@mui/icons-material/LocalPrintshopRounded";
import BarcodeIcon from "@mui/icons-material/QrCode2Rounded";

import { parseApiResponse } from "@/lib/api";
import type { ProductView, SessionUser } from "@/types";

type Summary = {
  revenue: number;
  totalOrders: number;
  activeExitQrs: number;
  lowStockItems: number;
};

type AdminPanelProps = {
  user: SessionUser;
};

type NewProductForm = {
  name: string;
  code: string;
  price: string;
  stock: string;
  category: string;
  image: string;
};

const emptyNewProduct: NewProductForm = {
  name: "",
  code: "",
  price: "",
  stock: "0",
  category: "",
  image: "",
};

const statCards = [
  {
    key: "revenue",
    label: "Total Revenue",
    icon: TrendingUpRoundedIcon,
    iconColor: "#5eead4",
    cssClass: "stat-card-1",
    format: (v: number) => `Rs. ${v.toFixed(2)}`,
  },
  {
    key: "totalOrders",
    label: "Orders",
    icon: ShoppingBagRoundedIcon,
    iconColor: "#93bbfd",
    cssClass: "stat-card-2",
    format: (v: number) => String(v),
  },
  {
    key: "activeExitQrs",
    label: "Active Exit QRs",
    icon: QrCodeRoundedIcon,
    iconColor: "#fcd34d",
    cssClass: "stat-card-3",
    format: (v: number) => String(v),
  },
  {
    key: "lowStockItems",
    label: "Low Stock Items",
    icon: WarningAmberRoundedIcon,
    iconColor: "#fca5a5",
    cssClass: "stat-card-4",
    format: (v: number) => String(v),
  },
];

export function AdminPanel({ user }: AdminPanelProps) {
  const [products, setProducts] = useState<ProductView[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Add product form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState<NewProductForm>(emptyNewProduct);
  const [addLoading, setAddLoading] = useState(false);
  const [addFieldErrors, setAddFieldErrors] = useState<Record<string, string>>({});

  // Edit state
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<ProductView | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Barcode print state
  const [barcodePrintTarget, setBarcodePrintTarget] = useState<ProductView | null>(null);
  const [barcodeImgSrc, setBarcodeImgSrc] = useState<string | null>(null);
  const [barcodeImgLoading, setBarcodeImgLoading] = useState(false);

  const lowStockCodes = useMemo(
    () => new Set(products.filter((product) => product.stock < 10).map((product) => product.code)),
    [products]
  );

  const loadData = useCallback(async () => {
    const [productsData, summaryData] = await Promise.all([
      parseApiResponse<{ products: ProductView[] }>(await fetch("/api/admin/products")),
      parseApiResponse<{ summary: Summary }>(await fetch("/api/admin/summary")),
    ]);

    setProducts(productsData.products);
    setSummary(summaryData.summary);
  }, []);

  useEffect(() => {
    let active = true;

    void Promise.all([
      fetch("/api/admin/products").then((response) =>
        parseApiResponse<{ products: ProductView[] }>(response)
      ),
      fetch("/api/admin/summary").then((response) =>
        parseApiResponse<{ summary: Summary }>(response)
      ),
    ])
      .then(([productsData, summaryData]) => {
        if (!active) {
          return;
        }

        setProducts(productsData.products);
        setSummary(summaryData.summary);
      })
      .catch((loadError) => {
        if (!active) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "We could not load admin analytics right now."
        );
      });

    return () => {
      active = false;
    };
  }, [user.email]);

  const updateStock = (code: string, stock: number) => {
    setProducts((current) =>
      current.map((product) => (product.code === code ? { ...product, stock } : product))
    );
  };

  const saveProduct = async (product: ProductView) => {
    setMessage(null);
    setError(null);

    if (!Number.isFinite(product.stock) || product.stock < 0) {
      setError(`Enter a valid stock quantity for ${product.name}.`);
      return;
    }

    try {
      await parseApiResponse(
        await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(product),
        })
      );

      setMessage(`${product.name} updated.`);
      await loadData();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "We could not update inventory right now."
      );
    }
  };

  // --- Add product logic ---

  const updateNewProductField = (field: keyof NewProductForm, value: string) => {
    setNewProduct((current) => ({ ...current, [field]: value }));
    // Clear the field error when user starts typing
    if (addFieldErrors[field]) {
      setAddFieldErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  };

  const validateNewProduct = () => {
    const errors: Record<string, string> = {};

    if (!newProduct.name.trim()) {
      errors.name = "Product name is required.";
    }

    if (!newProduct.code.trim()) {
      errors.code = "SKU code is required.";
    } else if (!/^[A-Z0-9][A-Z0-9\-]*$/.test(newProduct.code.trim())) {
      errors.code = "Must be uppercase letters, digits, and hyphens (e.g. SKU-ITEM).";
    }

    const price = Number(newProduct.price);
    if (!newProduct.price || !Number.isFinite(price) || price <= 0) {
      errors.price = "Enter a valid price greater than 0.";
    }

    const stock = Number(newProduct.stock);
    if (newProduct.stock === "" || !Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
      errors.stock = "Enter a valid non-negative whole number.";
    }

    if (!newProduct.category.trim()) {
      errors.category = "Category is required.";
    }

    if (newProduct.image.trim()) {
      try {
        new URL(newProduct.image.trim());
      } catch {
        errors.image = "Enter a valid URL.";
      }
    }

    setAddFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddProduct = async () => {
    setMessage(null);
    setError(null);

    if (!validateNewProduct()) {
      return;
    }

    setAddLoading(true);

    try {
      await parseApiResponse(
        await fetch("/api/admin/products", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newProduct.name.trim(),
            code: newProduct.code.trim().toUpperCase(),
            price: Number(newProduct.price),
            stock: Number(newProduct.stock),
            category: newProduct.category.trim(),
            image: newProduct.image.trim(),
          }),
        })
      );

      setMessage(`${newProduct.name.trim()} has been added to inventory.`);
      setNewProduct(emptyNewProduct);
      setAddFieldErrors({});
      setShowAddForm(false);
      await loadData();
    } catch (addError) {
      setError(
        addError instanceof Error
          ? addError.message
          : "We could not add this product right now."
      );
    } finally {
      setAddLoading(false);
    }
  };

  // --- Edit product logic ---

  const startEditing = (product: ProductView) => {
    setEditingCode(product.code);
    setEditForm({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
      image: product.image || "",
    });
  };

  const cancelEditing = () => {
    setEditingCode(null);
    setEditForm({});
  };

  const saveEditedProduct = async (product: ProductView) => {
    setMessage(null);
    setError(null);

    const price = Number(editForm.price);
    const stock = Number(editForm.stock);

    if (!editForm.name?.trim()) { setError("Product name is required."); return; }
    if (!Number.isFinite(price) || price <= 0) { setError("Enter a valid price."); return; }
    if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) { setError("Enter a valid stock."); return; }
    if (!editForm.category?.trim()) { setError("Category is required."); return; }
    if (editForm.image?.trim()) {
      try { new URL(editForm.image.trim()); } catch { setError("Enter a valid image URL or leave empty."); return; }
    }

    try {
      await parseApiResponse(
        await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...product,
            name: editForm.name.trim(),
            price,
            stock,
            category: editForm.category.trim(),
            image: editForm.image?.trim() || "",
          }),
        })
      );
      setMessage(`${editForm.name.trim()} updated.`);
      setEditingCode(null);
      setEditForm({});
      await loadData();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update product.");
    }
  };

  // --- Delete product logic ---

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setMessage(null);
    setError(null);

    try {
      await parseApiResponse(
        await fetch("/api/admin/products", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ _id: deleteTarget._id }),
        })
      );
      setMessage(`${deleteTarget.name} has been deleted.`);
      setDeleteTarget(null);
      await loadData();
    } catch (delError) {
      setError(delError instanceof Error ? delError.message : "Could not delete product.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const openBarcodeDialog = async (product: ProductView) => {
    setBarcodePrintTarget(product);
    setBarcodeImgSrc(null);
    if (!product.barcode) return;
    setBarcodeImgLoading(true);
    try {
      const res = await fetch(`/api/admin/barcodes/${encodeURIComponent(product.code)}`);
      if (res.ok) {
        const blob = await res.blob();
        setBarcodeImgSrc(URL.createObjectURL(blob));
      }
    } finally {
      setBarcodeImgLoading(false);
    }
  };

  const handlePrintLabel = () => {
    if (!barcodePrintTarget || !barcodeImgSrc) return;
    const win = window.open("", "_blank", "width=400,height=300");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Barcode Label – ${barcodePrintTarget.name}</title>
          <style>
            @page { size: 60mm 40mm; margin: 0; }
            body {
              font-family: Arial, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              width: 60mm;
              height: 40mm;
              margin: 0;
              padding: 2mm;
              box-sizing: border-box;
            }
            .product-name {
              font-size: 7pt;
              font-weight: 700;
              text-align: center;
              margin-bottom: 1mm;
              max-width: 56mm;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
            img { max-width: 54mm; display: block; }
            .price {
              font-size: 8pt;
              font-weight: 700;
              margin-top: 1mm;
            }
            .ean {
              font-size: 5.5pt;
              color: #555;
              letter-spacing: 0.5px;
            }
          </style>
        </head>
        <body>
          <div class="product-name">${barcodePrintTarget.name}</div>
          <img src="${barcodeImgSrc}" />
          <div class="price">Rs. ${barcodePrintTarget.price.toFixed(2)}</div>
          <div class="ean">${barcodePrintTarget.barcode ?? ""}</div>
          <script>window.onload = () => { window.print(); window.close(); }<\/script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <Stack spacing={3}>
      {/* Stat cards */}
      <Grid container spacing={2} className="stagger-children">
        {statCards.map((card) => {
          const Icon = card.icon;
          const value = summary ? (summary as Record<string, number>)[card.key] ?? 0 : 0;

          return (
            <Grid key={card.key} size={{ xs: 12, sm: 6, lg: 3 }}>
              <Card
                className={card.cssClass}
                sx={{
                  "&:hover": { transform: "translateY(-4px)" },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary", mb: 1, fontSize: "0.78rem", fontWeight: 500 }}
                      >
                        {card.label}
                      </Typography>
                      <Typography
                        variant="h3"
                        sx={{
                          fontWeight: 800,
                          color: "#f1f5f9",
                          lineHeight: 1,
                        }}
                      >
                        {card.format(value)}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 44,
                        height: 44,
                        borderRadius: "14px",
                        background: "rgba(255, 255, 255, 0.04)",
                        border: "1px solid rgba(255, 255, 255, 0.06)",
                      }}
                    >
                      <Icon sx={{ fontSize: 22, color: card.iconColor }} />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      {/* Add Product card */}
      <Card className="animate-fade-in-up" sx={{ animationDelay: "0.2s" }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Stack spacing={2.5}>
            {/* Header with toggle button */}
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 44,
                    height: 44,
                    borderRadius: "14px",
                    background: "rgba(52, 211, 153, 0.1)",
                    border: "1px solid rgba(52, 211, 153, 0.2)",
                  }}
                >
                  <AddCircleOutlineRoundedIcon sx={{ fontSize: 22, color: "#6ee7b7" }} />
                </Box>
                <Box>
                  <Typography variant="h5">Add New Product</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Create a new item for your store inventory.
                  </Typography>
                </Box>
              </Box>
              <Button
                variant={showAddForm ? "text" : "contained"}
                onClick={() => {
                  setShowAddForm(!showAddForm);
                  if (!showAddForm) {
                    setAddFieldErrors({});
                  }
                }}
                startIcon={showAddForm ? <CloseRoundedIcon /> : <AddCircleOutlineRoundedIcon />}
                sx={{
                  minWidth: 120,
                  ...(showAddForm && {
                    color: "text.secondary",
                  }),
                }}
              >
                {showAddForm ? "Cancel" : "Add Item"}
              </Button>
            </Box>

            {/* Collapsible form */}
            <Collapse in={showAddForm}>
              <Box
                sx={{
                  p: 3,
                  borderRadius: "16px",
                  background: "rgba(52, 211, 153, 0.03)",
                  border: "1px solid rgba(52, 211, 153, 0.1)",
                }}
              >
                <Stack spacing={2.5}>
                  {/* Row 1: Name + Code */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      label="Product Name"
                      placeholder="e.g. Organic Honey"
                      value={newProduct.name}
                      onChange={(e) => updateNewProductField("name", e.target.value)}
                      error={Boolean(addFieldErrors.name)}
                      helperText={addFieldErrors.name}
                      fullWidth
                    />
                    <TextField
                      label="SKU Code"
                      placeholder="e.g. SKU-HONEY"
                      value={newProduct.code}
                      onChange={(e) => updateNewProductField("code", e.target.value.toUpperCase())}
                      error={Boolean(addFieldErrors.code)}
                      helperText={addFieldErrors.code || "Uppercase letters, digits, hyphens"}
                      fullWidth
                    />
                  </Stack>

                  {/* Row 2: Price + Stock + Category */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      label="Price (Rs.)"
                      type="number"
                      placeholder="e.g. 5.99"
                      value={newProduct.price}
                      onChange={(e) => updateNewProductField("price", e.target.value)}
                      error={Boolean(addFieldErrors.price)}
                      helperText={addFieldErrors.price}
                      slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
                      fullWidth
                    />
                    <TextField
                      label="Initial Stock"
                      type="number"
                      placeholder="e.g. 50"
                      value={newProduct.stock}
                      onChange={(e) => updateNewProductField("stock", e.target.value)}
                      error={Boolean(addFieldErrors.stock)}
                      helperText={addFieldErrors.stock}
                      slotProps={{ htmlInput: { min: 0 } }}
                      fullWidth
                    />
                    <TextField
                      label="Category"
                      placeholder="e.g. Pantry"
                      value={newProduct.category}
                      onChange={(e) => updateNewProductField("category", e.target.value)}
                      error={Boolean(addFieldErrors.category)}
                      helperText={addFieldErrors.category}
                      fullWidth
                    />
                  </Stack>

                  {/* Row 3: Image URL (optional) */}
                  <TextField
                    label="Image URL (optional)"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={newProduct.image}
                    onChange={(e) => updateNewProductField("image", e.target.value)}
                    error={Boolean(addFieldErrors.image)}
                    helperText={addFieldErrors.image || "Optional — full URL to a product image"}
                    fullWidth
                  />

                  {/* Quick-fill hint */}
                  <Typography variant="body2" sx={{ color: "text.secondary", opacity: 0.7 }}>
                    Tip: You can use Unsplash URLs for product images. The SKU code must be unique across all products.
                  </Typography>

                  {/* Submit */}
                  <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
                    <Button
                      variant="text"
                      onClick={() => {
                        setNewProduct(emptyNewProduct);
                        setAddFieldErrors({});
                      }}
                      sx={{ color: "text.secondary" }}
                    >
                      Reset
                    </Button>
                    <Button
                      variant="contained"
                      onClick={handleAddProduct}
                      disabled={addLoading}
                      startIcon={<AddCircleOutlineRoundedIcon />}
                      sx={{
                        background: "linear-gradient(135deg, #34d399 0%, #14b8a6 100%)",
                        "&:hover": {
                          background: "linear-gradient(135deg, #10b981 0%, #0d9488 100%)",
                        },
                      }}
                    >
                      {addLoading ? "Adding…" : "Add Product"}
                    </Button>
                  </Box>
                </Stack>
              </Box>
            </Collapse>
          </Stack>
        </CardContent>
      </Card>

      {/* Inventory card */}
      <Card className="animate-fade-in-up" sx={{ animationDelay: "0.25s" }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Stack spacing={2.5}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 44,
                    height: 44,
                    borderRadius: "14px",
                    background: "rgba(167, 139, 250, 0.1)",
                    border: "1px solid rgba(167, 139, 250, 0.2)",
                  }}
                >
                  <InventoryRoundedIcon sx={{ fontSize: 22, color: "#c4b5fd" }} />
                </Box>
                <Box>
                  <Typography variant="h5">Inventory</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Manage stock levels and pricing for all products.
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={`${products.length} product${products.length !== 1 ? "s" : ""}`}
                size="small"
                sx={{
                  background: "rgba(167, 139, 250, 0.1)",
                  color: "#c4b5fd",
                  fontWeight: 600,
                  fontSize: "0.72rem",
                }}
              />
            </Box>

            <Divider />

            {/* Product rows */}
            {products.length === 0 ? (
              <Alert severity="info">
                No products in inventory yet. Use the &quot;Add New Product&quot; section above to create your first item.
              </Alert>
            ) : (
              <Stack spacing={0}>
                {products.map((product, index) => {
                  const isEditing = editingCode === product.code;

                  return (
                    <Box
                      key={product.code}
                      sx={{
                        p: 2,
                        borderRadius: "14px",
                        transition: "background 0.2s ease",
                        background: isEditing
                          ? "rgba(167, 139, 250, 0.04)"
                          : lowStockCodes.has(product.code)
                            ? "rgba(248, 113, 113, 0.04)"
                            : "transparent",
                        borderBottom: index < products.length - 1
                          ? "1px solid rgba(148, 163, 184, 0.06)"
                          : "none",
                        "&:hover": {
                          background: isEditing
                            ? "rgba(167, 139, 250, 0.06)"
                            : lowStockCodes.has(product.code)
                              ? "rgba(248, 113, 113, 0.07)"
                              : "rgba(255, 255, 255, 0.02)",
                        },
                      }}
                    >
                      {isEditing ? (
                        /* ---- Inline edit mode ---- */
                        <Stack spacing={2}>
                          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField label="Name" value={editForm.name || ""} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} size="small" fullWidth />
                            <TextField label="Price (Rs.)" type="number" value={editForm.price || ""} onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))} size="small" slotProps={{ htmlInput: { min: 0, step: 0.01 } }} fullWidth />
                          </Stack>
                          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField label="Stock" type="number" value={editForm.stock || ""} onChange={(e) => setEditForm((f) => ({ ...f, stock: e.target.value }))} size="small" slotProps={{ htmlInput: { min: 0 } }} fullWidth />
                            <TextField label="Category" value={editForm.category || ""} onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))} size="small" fullWidth />
                          </Stack>
                          <TextField label="Image URL (optional)" value={editForm.image || ""} onChange={(e) => setEditForm((f) => ({ ...f, image: e.target.value }))} size="small" fullWidth />
                          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                            <Button variant="text" size="small" onClick={cancelEditing} sx={{ color: "text.secondary" }}>Cancel</Button>
                            <Button variant="contained" size="small" startIcon={<CheckRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => saveEditedProduct(product)} sx={{ background: "linear-gradient(135deg, #a78bfa 0%, #818cf8 100%)", "&:hover": { background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)" } }}>Save Changes</Button>
                          </Box>
                        </Stack>
                      ) : (
                        /* ---- Display mode ---- */
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", md: "1.4fr 0.8fr 140px auto" },
                            gap: 2,
                            alignItems: "center",
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Box>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }}>
                                  {product.name}
                                </Typography>
                                {lowStockCodes.has(product.code) && (
                                  <Chip
                                    label="LOW"
                                    size="small"
                                    sx={{
                                      height: 20,
                                      fontSize: "0.62rem",
                                      fontWeight: 800,
                                      letterSpacing: "0.05em",
                                      backgroundColor: "rgba(248, 113, 113, 0.12)",
                                      color: "#fca5a5",
                                      border: "1px solid rgba(248, 113, 113, 0.25)",
                                    }}
                                  />
                                )}
                              </Box>
                              <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem" }}>
                                {product.code} &middot; {product.category}
                              </Typography>
                            </Box>
                          </Box>

                          <Typography sx={{ fontWeight: 600, color: "#5eead4", fontSize: "0.9rem" }}>
                            Rs. {product.price.toFixed(2)}
                          </Typography>

                          <TextField
                            type="number"
                            label="Stock"
                            value={product.stock}
                            onChange={(e) => updateStock(product.code, Number(e.target.value))}
                            slotProps={{ htmlInput: { min: 0 } }}
                            size="small"
                          />

                          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<SaveRoundedIcon sx={{ fontSize: 16 }} />}
                              onClick={() => saveProduct(product)}
                              sx={{ fontSize: "0.78rem" }}
                            >
                              Save
                            </Button>
                            <Tooltip title={product.barcode ? "Print barcode label" : "No barcode — re-add product to generate one"}>
                              <span>
                                <IconButton
                                  size="small"
                                  onClick={() => openBarcodeDialog(product)}
                                  disabled={!product.barcode}
                                  sx={{ color: "#5eead4", "&.Mui-disabled": { opacity: 0.3 } }}
                                >
                                  <LocalPrintshopRoundedIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Tooltip title="Edit all fields">
                              <IconButton size="small" onClick={() => startEditing(product)} sx={{ color: "#c4b5fd" }}>
                                <EditRoundedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete product">
                              <IconButton size="small" onClick={() => setDeleteTarget(product)} sx={{ color: "#fca5a5" }}>
                                <DeleteRoundedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        slotProps={{ paper: { sx: { background: "#1e293b", borderRadius: "16px", border: "1px solid rgba(148,163,184,0.1)" } } }}
      >
        <DialogTitle sx={{ color: "#f1f5f9" }}>Delete Product</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "#94a3b8" }}>
            Are you sure you want to delete <strong style={{ color: "#fca5a5" }}>{deleteTarget?.name}</strong> ({deleteTarget?.code})? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ color: "text.secondary" }}>Cancel</Button>
          <Button
            onClick={handleDeleteProduct}
            disabled={deleteLoading}
            variant="contained"
            sx={{ background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", "&:hover": { background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)" } }}
          >
            {deleteLoading ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Barcode label preview dialog */}
      <Dialog
        open={Boolean(barcodePrintTarget)}
        onClose={() => {
          setBarcodePrintTarget(null);
          setBarcodeImgSrc(null);
        }}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { background: "#1e293b", borderRadius: "20px", border: "1px solid rgba(94,234,212,0.15)", overflow: "visible" } } }}
      >
        <DialogTitle sx={{ color: "#f1f5f9", display: "flex", alignItems: "center", gap: 1 }}>
          <BarcodeIcon sx={{ color: "#5eead4", fontSize: 22 }} />
          Barcode Label
        </DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              py: 2,
            }}
          >
            {/* Label preview card */}
            <Box
              sx={{
                background: "#fff",
                borderRadius: "12px",
                p: 2.5,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 0.5,
                width: "100%",
                maxWidth: 280,
                boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
              }}
            >
              <Typography
                sx={{
                  fontFamily: "Arial, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  color: "#111",
                  textAlign: "center",
                  mb: 0.5,
                }}
              >
                {barcodePrintTarget?.name}
              </Typography>

              {barcodeImgLoading ? (
                <Box sx={{ py: 3, color: "#64748b", fontSize: "0.8rem" }}>Generating barcode…</Box>
              ) : barcodeImgSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={barcodeImgSrc}
                  alt={`EAN-13 barcode for ${barcodePrintTarget?.name}`}
                  style={{ maxWidth: "100%", display: "block" }}
                />
              ) : (
                <Box sx={{ py: 3, color: "#ef4444", fontSize: "0.8rem" }}>No barcode available.</Box>
              )}

              <Typography sx={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: "0.95rem", color: "#111" }}>
                Rs. {barcodePrintTarget?.price.toFixed(2)}
              </Typography>
              <Typography sx={{ fontFamily: "monospace", fontSize: "0.65rem", color: "#555", letterSpacing: "0.5px" }}>
                {barcodePrintTarget?.barcode}
              </Typography>
            </Box>

            <Typography variant="body2" sx={{ color: "#64748b", textAlign: "center", fontSize: "0.75rem" }}>
              Print this label and stick it on the shelf. Shoppers scan it to add items to their cart.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            onClick={() => {
              setBarcodePrintTarget(null);
              setBarcodeImgSrc(null);
            }}
            sx={{ color: "text.secondary" }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            disabled={!barcodeImgSrc}
            startIcon={<LocalPrintshopRoundedIcon />}
            onClick={handlePrintLabel}
            sx={{
              background: "linear-gradient(135deg, #5eead4 0%, #14b8a6 100%)",
              color: "#0f172a",
              fontWeight: 700,
              "&:hover": { background: "linear-gradient(135deg, #2dd4bf 0%, #0d9488 100%)" },
              "&.Mui-disabled": { opacity: 0.4 },
            }}
          >
            Print Label
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
