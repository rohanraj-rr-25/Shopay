"use client";

import React from "react";
import Barcode from "react-barcode";
import { Box, Card, CardContent, Container, Grid, Typography } from "@mui/material";

const skus = ["SKU-APPLE", "SKU-MILK", "SKU-BREAD", "SKU-COFFEE", "SKU-CHOC", "SKU-WATER"];

export default function BarcodesPage() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h3" sx={{ mb: 4, fontWeight: "bold", textAlign: "center" }}>
        Demo Barcodes
      </Typography>
      <Typography variant="body1" sx={{ mb: 6, textAlign: "center", color: "text.secondary" }}>
        Scan these with your phone camera in the Shopper App.
      </Typography>

      <Grid container spacing={4}>
        {skus.map((sku) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={sku}>
            <Card sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 4 }}>
              <CardContent>
                <Barcode value={sku} width={2} height={60} displayValue={true} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
