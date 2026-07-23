import Link from "next/link";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";

const portals = [
  {
    title: "Shopper Portal",
    description: "Scan items, pay, and carry a receipt QR to the exit checkpoint.",
    href: "/shopper/login",
    icon: ShoppingCartRoundedIcon,
  },
  {
    title: "Guard Portal",
    description: "Verify exit QR tokens and confirm purchased items at the gate.",
    href: "/guard/login",
    icon: ShieldRoundedIcon,
  },
  {
    title: "Admin Portal",
    description: "Update inventory and review store performance from the admin console.",
    href: "/admin/login",
    icon: AdminPanelSettingsRoundedIcon,
  },
  {
    title: "Demo Barcodes",
    description: "Generate and display barcodes for testing the real camera scanner in the Shopper Portal.",
    href: "/barcodes",
    icon: LocalOfferRoundedIcon,
  },
];

export default function HomePage() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#ffffff", color: "#000000", position: "relative" }}>
      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1, py: { xs: 6, md: 10 } }}>
        <Stack spacing={6}>
          {/* Hero section */}
          <Box
            className="animate-fade-in-up"
            sx={{
              p: { xs: 4, md: 6 },
              textAlign: { xs: "left", md: "center" },
              border: "2px solid #000000",
              borderRadius: "12px",
              bgcolor: "#ffffff",
              boxShadow: "6px 6px 0px #000000",
            }}
          >
            {/* Floating icon */}
            <Box
              sx={{
                display: "inline-flex",
                p: 2,
                borderRadius: "10px",
                bgcolor: "#000000",
                color: "#ffffff",
                mb: 3,
              }}
            >
              <StorefrontRoundedIcon sx={{ fontSize: 36, color: "#ffffff" }} />
            </Box>

            <Typography
              variant="h1"
              sx={{
                maxWidth: 760,
                mx: { md: "auto" },
                mb: 2,
                fontWeight: 900,
                fontSize: { xs: "2.25rem", md: "3.25rem" },
                color: "#000000",
                letterSpacing: "-0.03em",
              }}
            >
              Self-Checkout Hub
            </Typography>

            <Typography
              sx={{
                maxWidth: 620,
                mx: { md: "auto" },
                color: "rgba(0, 0, 0, 0.75)",
                fontSize: { xs: "1rem", md: "1.125rem" },
                lineHeight: 1.7,
                fontWeight: 500,
              }}
            >
              Fully separated portals for shoppers, guards, and admins.
              Choose the workspace that matches your role to get started.
            </Typography>
          </Box>

          {/* Portal cards */}
          <Grid container spacing={3} className="stagger-children">
            {portals.map((portal) => {
              const Icon = portal.icon;

              return (
                <Grid key={portal.title} size={{ xs: 12, sm: 6, lg: 3 }}>
                  <Card
                    sx={{
                      height: "100%",
                      bgcolor: "#ffffff",
                      border: "2px solid #000000",
                      borderRadius: "10px",
                      boxShadow: "none",
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        boxShadow: "5px 5px 0px #000000",
                        transform: "translateY(-3px)",
                      },
                    }}
                  >
                    <CardContent sx={{ p: 4 }}>
                      <Stack spacing={3} sx={{ height: "100%" }}>
                        {/* Icon badge */}
                        <Box
                          sx={{
                            width: 56,
                            height: 56,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: "10px",
                            bgcolor: "#000000",
                            color: "#ffffff",
                            border: "2px solid #000000",
                          }}
                        >
                          <Icon sx={{ fontSize: 28, color: "#ffffff" }} />
                        </Box>

                        {/* Text */}
                        <Box>
                          <Typography variant="h5" sx={{ mb: 1, color: "#000000", fontWeight: 800 }}>
                            {portal.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ color: "rgba(0, 0, 0, 0.75)", lineHeight: 1.6 }}
                          >
                            {portal.description}
                          </Typography>
                        </Box>

                        {/* Action */}
                        <Box sx={{ mt: "auto", pt: 1 }}>
                          <Link href={portal.href} style={{ width: "100%", display: "block" }}>
                            <Button
                              variant="contained"
                              endIcon={<ArrowForwardRoundedIcon />}
                              fullWidth
                              sx={{
                                px: 3,
                                py: 1.25,
                                bgcolor: "#000000",
                                color: "#ffffff",
                                border: "2px solid #000000",
                                "&:hover": {
                                  bgcolor: "#ffffff",
                                  color: "#000000",
                                },
                              }}
                            >
                              Open Portal
                            </Button>
                          </Link>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* Footer tagline */}
          <Typography
            variant="body2"
            sx={{
              textAlign: "center",
              color: "#000000",
              fontWeight: 600,
              opacity: 0.7,
              pt: 2,
            }}
            className="animate-fade-in"
          >
            Built with Next.js, MUI, and MongoDB &middot; Self Checkout Hub
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
