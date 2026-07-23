"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Box,
  Chip,
  Container,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import QrCodeScannerRoundedIcon from "@mui/icons-material/QrCodeScannerRounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";

import { clearStoredUser } from "@/lib/client-session";
import type { SessionUser } from "@/types";
import { ShopperPanel } from "@/components/ShopperPanel";
import { ShopperOrdersPanel } from "@/components/ShopperOrdersPanel";

const tabs = [
  { label: "Checkout", icon: QrCodeScannerRoundedIcon, path: "/shopper" },
  { label: "My Orders", icon: ShoppingBagRoundedIcon, path: "/shopper/orders" },
];

export function ShopperWorkspaceShell({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await signOut({ redirect: false });
    } finally {
      clearStoredUser();
      router.push("/shopper/login");
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#ffffff", color: "#000000", display: "flex", flexDirection: "column" }}>
      {/* Top nav bar */}
      <Box
        component="header"
        sx={{
          position: "sticky", top: 0, zIndex: 100,
          bgcolor: "#ffffff",
          borderBottom: "2px solid #000000",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: "flex", alignItems: "center", py: 1.5, gap: 2 }}>
            {/* Brand */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
              <Box
                sx={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  width: 34, height: 34, borderRadius: "6px",
                  bgcolor: "#000000", color: "#ffffff",
                }}
              >
                <StorefrontRoundedIcon sx={{ fontSize: 18, color: "#ffffff" }} />
              </Box>
              <Typography sx={{ fontWeight: 900, fontSize: "0.95rem", color: "#000000", display: { xs: "none", sm: "block" } }}>
                Shopay
              </Typography>
            </Box>

            {/* Tabs */}
            <Box sx={{ display: "flex", gap: 1, flexGrow: 1, justifyContent: "center" }}>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = pathname === tab.path;
                return (
                  <Box
                    key={tab.path}
                    component={Link}
                    href={tab.path}
                    sx={{
                      display: "flex", alignItems: "center", gap: 0.75,
                      px: 2, py: 0.75, borderRadius: "6px",
                      fontSize: "0.85rem", fontWeight: isActive ? 800 : 600,
                      color: isActive ? "#ffffff" : "#000000",
                      bgcolor: isActive ? "#000000" : "transparent",
                      border: "1.5px solid #000000",
                      transition: "all 0.15s ease",
                      textDecoration: "none",
                      "&:hover": {
                        bgcolor: isActive ? "#222222" : "rgba(0,0,0,0.06)",
                      },
                    }}
                  >
                    <Icon sx={{ fontSize: 16 }} />
                    {tab.label}
                  </Box>
                );
              })}
            </Box>

            {/* User + logout */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
              <Chip
                label={user.name.split(" ")[0]}
                size="small"
                sx={{
                  fontSize: "0.75rem", fontWeight: 800, height: 28,
                  color: "#000000", borderColor: "#000000",
                  backgroundColor: "#ffffff",
                  display: { xs: "none", sm: "flex" },
                }}
                variant="outlined"
              />
              <IconButton size="small" onClick={handleLogout} title="Logout" sx={{ color: "#000000", border: "1.5px solid #000000" }}>
                <LogoutRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Page content */}
      <Box component="main" sx={{ flexGrow: 1, py: { xs: 2, md: 3 } }}>
        <Container maxWidth="lg">
          <Stack spacing={3}>
            {pathname === "/shopper/orders" ? (
              <ShopperOrdersPanel user={user} />
            ) : (
              <ShopperPanel user={user} />
            )}
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
