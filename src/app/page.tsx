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
    gradient: "linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, rgba(14, 165, 233, 0.1) 100%)",
    glowColor: "rgba(20, 184, 166, 0.25)",
    iconColor: "#5eead4",
  },
  {
    title: "Guard Portal",
    description: "Verify exit QR tokens and confirm purchased items at the gate.",
    href: "/guard/login",
    icon: ShieldRoundedIcon,
    gradient: "linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(167, 139, 250, 0.1) 100%)",
    glowColor: "rgba(96, 165, 250, 0.25)",
    iconColor: "#93bbfd",
  },
  {
    title: "Admin Portal",
    description: "Update inventory and review store performance from the admin console.",
    href: "/admin/login",
    icon: AdminPanelSettingsRoundedIcon,
    gradient: "linear-gradient(135deg, rgba(167, 139, 250, 0.15) 0%, rgba(236, 72, 153, 0.1) 100%)",
    glowColor: "rgba(167, 139, 250, 0.25)",
    iconColor: "#c4b5fd",
  },
  {
    title: "Demo Barcodes",
    description: "Generate and display barcodes for testing the real camera scanner in the Shopper Portal.",
    href: "/barcodes",
    icon: LocalOfferRoundedIcon,
    gradient: "linear-gradient(135deg, rgba(244, 63, 94, 0.15) 0%, rgba(251, 146, 60, 0.1) 100%)",
    glowColor: "rgba(244, 63, 94, 0.25)",
    iconColor: "#fb7185",
  },
];

export default function HomePage() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", position: "relative" }}>
      {/* Dot pattern background */}
      <Box
        className="dot-pattern"
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      {/* Top ambient glow */}
      <Box
        sx={{
          position: "fixed",
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "80%",
          height: "50%",
          background: "radial-gradient(ellipse, rgba(20, 184, 166, 0.06) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1, py: { xs: 6, md: 10 } }}>
        <Stack spacing={6}>
          {/* Hero section */}
          <Box
            className="hero-gradient animate-fade-in-up"
            sx={{
              p: { xs: 4, md: 6 },
              textAlign: { xs: "left", md: "center" },
            }}
          >
            {/* Floating icon */}
            <Box
              className="animate-float"
              sx={{
                display: "inline-flex",
                p: 2,
                borderRadius: "16px",
                background: "rgba(20, 184, 166, 0.1)",
                border: "1px solid rgba(20, 184, 166, 0.2)",
                mb: 3,
              }}
            >
              <StorefrontRoundedIcon sx={{ fontSize: 36, color: "#5eead4" }} />
            </Box>

            <Typography
              variant="h1"
              className="gradient-text"
              sx={{
                maxWidth: 760,
                mx: { md: "auto" },
                mb: 2,
                fontSize: { xs: "2rem", md: "3rem" },
              }}
            >
              Self-Checkout Hub
            </Typography>

            <Typography
              sx={{
                maxWidth: 620,
                mx: { md: "auto" },
                color: "text.secondary",
                fontSize: { xs: "1rem", md: "1.125rem" },
                lineHeight: 1.7,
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
                      background: portal.gradient,
                      "&:hover": {
                        borderColor: portal.glowColor,
                        boxShadow: `0 16px 48px rgba(0, 0, 0, 0.4), 0 0 30px ${portal.glowColor}`,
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
                            borderRadius: "14px",
                            background: "rgba(255, 255, 255, 0.04)",
                            border: "1px solid rgba(255, 255, 255, 0.06)",
                            transition: "all 0.3s ease",
                          }}
                        >
                          <Icon sx={{ fontSize: 28, color: portal.iconColor }} />
                        </Box>

                        {/* Text */}
                        <Box>
                          <Typography variant="h5" sx={{ mb: 1, color: "#f1f5f9" }}>
                            {portal.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ color: "text.secondary", lineHeight: 1.7 }}
                          >
                            {portal.description}
                          </Typography>
                        </Box>

                        {/* Action */}
                        <Box sx={{ mt: "auto", pt: 1 }}>
                          <Link href={portal.href}>
                            <Button
                              variant="contained"
                              endIcon={<ArrowForwardRoundedIcon />}
                              sx={{
                                px: 3,
                                py: 1.25,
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
              color: "text.secondary",
              opacity: 0.6,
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
