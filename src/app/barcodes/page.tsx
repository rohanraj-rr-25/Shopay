"use client";

import React from "react";
import Barcode from "react-barcode";
import { Box, Card, CardContent, Container, Grid, Typography } from "@mui/material";

const skus = ["SKU-APPLE", "SKU-MILK", "SKU-BREAD", "SKU-COFFEE", "SKU-CHOC", "SKU-WATER"];

export default function BarcodesPage() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#ffffff", color: "#000000" }}>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h3" sx={{ mb: 2, fontWeight: 900, textAlign: "center", color: "#000000" }}>
          Demo Barcodes
        </Typography>
        <Typography variant="body1" sx={{ mb: 6, textAlign: "center", color: "rgba(0, 0, 0, 0.75)", fontWeight: 600 }}>
          Scan these with your phone camera in the Shopper App.
        </Typography>

        <Grid container spacing={4}>
          {skus.map((sku) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={sku}>
              <Card
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  py: 4,
                  border: "2px solid #000000",
                  boxShadow: "4px 4px 0px #000000",
                  borderRadius: "10px",
                  bgcolor: "#ffffff",
                }}
              >
                <CardContent sx={{ display: "flex", justifyContent: "center" }}>
                  <Barcode value={sku} width={2} height={65} displayValue={true} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
