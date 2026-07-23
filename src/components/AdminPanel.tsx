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
    format: (v: number) => `Rs. ${v.toFixed(2)}`,
  },
  {
    key: "totalOrders",
    label: "Orders",
    icon: ShoppingBagRoundedIcon,
    format: (v: number) => String(v),
  },
  {
    key: "activeExitQrs",
    label: "Active Exit QRs",
    icon: QrCodeRoundedIcon,
    format: (v: number) => String(v),
  },
  {
    key: "lowStockItems",
    label: "Low Stock Items",
    icon: WarningAmberRoundedIcon,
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
        if (!active) return;
        setProducts(productsData.products);
        setSummary(summaryData.summary);
      })
      .catch((loadError) => {
        if (!active) return;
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

  const updateNewProductField = (field: keyof NewProductForm, value: string) => {
    setNewProduct((current) => ({ ...current, [field]: value }));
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

    if (!validateNewProduct()) return;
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
      setError(addError instanceof Error ? addError.message : "We could not add this product right now.");
    } finally {
      setAddLoading(false);
    }
  };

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
            body { font-family: Arial, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 60mm; height: 40mm; margin: 0; padding: 2mm; box-sizing: border-box; }
            .product-name { font-size: 7pt; font-weight: 700; text-align: center; margin-bottom: 1mm; max-width: 56mm; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
            img { max-width: 54mm; display: block; filter: grayscale(100%); }
            .price { font-size: 8pt; font-weight: 700; margin-top: 1mm; }
            .ean { font-size: 5.5pt; color: #000; letter-spacing: 0.5px; }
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
                sx={{
                  border: "2px solid #000000",
                  boxShadow: "4px 4px 0px #000000",
                  borderRadius: "10px",
                  bgcolor: "#ffffff",
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ color: "rgba(0,0,0,0.7)", mb: 1, fontSize: "0.8rem", fontWeight: 700 }}
                      >
                        {card.label}
                      </Typography>
                      <Typography
                        variant="h3"
                        sx={{
                          fontWeight: 900,
                          color: "#000000",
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
                        borderRadius: "8px",
                        bgcolor: "#000000",
                        color: "#ffffff",
                      }}
                    >
                      <Icon sx={{ fontSize: 22, color: "#ffffff" }} />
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
      <Card className="animate-fade-in-up" sx={{ border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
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
                    borderRadius: "8px",
                    bgcolor: "#000000",
                    color: "#ffffff",
                  }}
                >
                  <AddCircleOutlineRoundedIcon sx={{ fontSize: 22, color: "#ffffff" }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>Add New Product</Typography>
                  <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
                    Create a new item for your store inventory.
                  </Typography>
                </Box>
              </Box>
              <Button
                variant={showAddForm ? "outlined" : "contained"}
                onClick={() => {
                  setShowAddForm(!showAddForm);
                  if (!showAddForm) setAddFieldErrors({});
                }}
                startIcon={showAddForm ? <CloseRoundedIcon /> : <AddCircleOutlineRoundedIcon />}
                sx={{ minWidth: 120, borderWidth: 2, "&:hover": { borderWidth: 2 } }}
              >
                {showAddForm ? "Cancel" : "Add Item"}
              </Button>
            </Box>

            {/* Collapsible form */}
            <Collapse in={showAddForm}>
              <Box
                sx={{
                  p: 3,
                  borderRadius: "8px",
                  bgcolor: "#ffffff",
                  border: "2px solid #000000",
                }}
              >
                <Stack spacing={2.5}>
                  {/* Row 1 */}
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

                  {/* Row 2 */}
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

                  {/* Row 3 */}
                  <TextField
                    label="Image URL (optional)"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={newProduct.image}
                    onChange={(e) => updateNewProductField("image", e.target.value)}
                    error={Boolean(addFieldErrors.image)}
                    helperText={addFieldErrors.image || "Optional — full URL to a product image"}
                    fullWidth
                  />

                  {/* Submit */}
                  <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
                    <Button
                      variant="outlined"
                      onClick={() => { setNewProduct(emptyNewProduct); setAddFieldErrors({}); }}
                      sx={{ borderWidth: 2, "&:hover": { borderWidth: 2 } }}
                    >
                      Reset
                    </Button>
                    <Button
                      variant="contained"
                      onClick={handleAddProduct}
                      disabled={addLoading}
                      startIcon={<AddCircleOutlineRoundedIcon />}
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
      <Card className="animate-fade-in-up" sx={{ border: "2px solid #000000", boxShadow: "4px 4px 0px #000000", borderRadius: "10px" }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Stack spacing={2.5}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    width: 44, height: 44, borderRadius: "8px",
                    bgcolor: "#000000", color: "#ffffff",
                  }}
                >
                  <InventoryRoundedIcon sx={{ fontSize: 22, color: "#ffffff" }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>Inventory</Typography>
                  <Typography variant="body2" sx={{ color: "rgba(0,0,0,0.7)", fontWeight: 600 }}>
                    Manage stock levels and pricing for all products.
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={`${products.length} product${products.length !== 1 ? "s" : ""}`}
                size="small"
                sx={{
                  bgcolor: "#000000",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: "0.75rem",
                }}
              />
            </Box>

            <Divider sx={{ borderColor: "#000000", borderWidth: 1 }} />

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
                        borderRadius: "8px",
                        bgcolor: "#ffffff",
                        borderBottom: index < products.length - 1 ? "1.5px solid #000000" : "none",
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
                            <Button variant="outlined" size="small" onClick={cancelEditing} sx={{ borderWidth: 1.5 }}>Cancel</Button>
                            <Button variant="contained" size="small" startIcon={<CheckRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => saveEditedProduct(product)}>Save Changes</Button>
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
                                <Typography sx={{ fontWeight: 800, fontSize: "0.95rem" }}>
                                  {product.name}
                                </Typography>
                                <Chip label={product.category} size="small" sx={{ fontSize: "0.68rem", fontWeight: 800, height: 20, border: "1px solid #000000" }} variant="outlined" />
                              </Box>
                              <Typography variant="body2" sx={{ fontSize: "0.78rem", color: "rgba(0,0,0,0.7)", fontFamily: "monospace", fontWeight: 700 }}>
                                {product.code}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Price */}
                          <Typography sx={{ fontWeight: 900, fontSize: "0.95rem", color: "#000000" }}>
                            Rs. {product.price.toFixed(2)}
                          </Typography>

                          {/* Stock control */}
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <IconButton size="small" onClick={() => updateStock(product.code, Math.max(0, product.stock - 1))}>
                              <CloseRoundedIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                            <TextField
                              type="number"
                              size="small"
                              value={product.stock}
                              onChange={(e) => updateStock(product.code, Number(e.target.value))}
                              slotProps={{ htmlInput: { min: 0, style: { width: 44, textAlign: "center", padding: "4px 2px", fontWeight: 800 } } }}
                            />
                            {lowStockCodes.has(product.code) && (
                              <Tooltip title="Low stock alert (< 10 units)">
                                <WarningAmberRoundedIcon sx={{ fontSize: 18, color: "#000000" }} />
                              </Tooltip>
                            )}
                          </Box>

                          {/* Action icons */}
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <IconButton size="small" title="Save stock" onClick={() => saveProduct(product)}>
                              <SaveRoundedIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                            <IconButton size="small" title="Print Barcode Label" onClick={() => openBarcodeDialog(product)}>
                              <BarcodeIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                            <IconButton size="small" title="Edit product" onClick={() => startEditing(product)}>
                              <EditRoundedIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                            <IconButton size="small" title="Delete product" onClick={() => setDeleteTarget(product)}>
                              <DeleteRoundedIcon sx={{ fontSize: 18 }} />
                            </IconButton>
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
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle sx={{ fontWeight: 900 }}>Delete Product?</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "#000000", fontWeight: 600 }}>
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong> ({deleteTarget?.code})? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleDeleteProduct} disabled={deleteLoading}>
            {deleteLoading ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Barcode label print dialog */}
      <Dialog open={Boolean(barcodePrintTarget)} onClose={() => setBarcodePrintTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Barcode Label</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ alignItems: "center", py: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>{barcodePrintTarget?.name}</Typography>
            <Typography variant="body2" sx={{ fontFamily: "monospace", fontWeight: 700 }}>{barcodePrintTarget?.code}</Typography>
            {barcodeImgLoading ? (
              <Typography variant="body2">Generating barcode label…</Typography>
            ) : barcodeImgSrc ? (
              <Box sx={{ p: 2, bgcolor: "#ffffff", border: "2px solid #000000", borderRadius: "8px" }}>
                {/* eslint-disable-next-html-next-image */}
                <img src={barcodeImgSrc} alt="Barcode Label" style={{ maxWidth: "100%", display: "block" }} />
              </Box>
            ) : (
              <Alert severity="warning">No barcode available for this product.</Alert>
            )}
            <Typography variant="body2" sx={{ fontWeight: 800 }}>Rs. {barcodePrintTarget?.price.toFixed(2)}</Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" onClick={() => setBarcodePrintTarget(null)}>Close</Button>
          <Button variant="contained" startIcon={<LocalPrintshopRoundedIcon />} onClick={handlePrintLabel} disabled={!barcodeImgSrc}>
            Print Label
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
