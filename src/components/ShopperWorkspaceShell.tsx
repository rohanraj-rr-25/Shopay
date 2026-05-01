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
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", display: "flex", flexDirection: "column" }}>
      {/* Top nav bar */}
      <Box
        component="header"
        sx={{
          position: "sticky", top: 0, zIndex: 100,
          background: "rgba(10,14,23,0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(148,163,184,0.08)",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: "flex", alignItems: "center", py: 1.5, gap: 2 }}>
            {/* Brand */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
              <Box
                sx={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  width: 32, height: 32, borderRadius: "9px",
                  background: "linear-gradient(135deg, rgba(20,184,166,0.2), rgba(14,165,233,0.15))",
                  border: "1px solid rgba(20,184,166,0.25)",
                }}
              >
                <StorefrontRoundedIcon sx={{ fontSize: 17, color: "#5eead4" }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: "0.88rem", color: "#f1f5f9", display: { xs: "none", sm: "block" } }}>
                Shopay
              </Typography>
            </Box>

            {/* Tabs */}
            <Box sx={{ display: "flex", gap: 0.5, flexGrow: 1, justifyContent: "center" }}>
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
                      px: 2, py: 1, borderRadius: "10px",
                      fontSize: "0.83rem", fontWeight: isActive ? 700 : 500,
                      color: isActive ? "#5eead4" : "#94a3b8",
                      background: isActive ? "rgba(20,184,166,0.1)" : "transparent",
                      border: isActive ? "1px solid rgba(20,184,166,0.2)" : "1px solid transparent",
                      transition: "all 0.15s ease",
                      textDecoration: "none",
                      "&:hover": {
                        background: isActive ? "rgba(20,184,166,0.12)" : "rgba(255,255,255,0.04)",
                        color: isActive ? "#5eead4" : "#f1f5f9",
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
                  fontSize: "0.72rem", fontWeight: 700, height: 26,
                  color: "#5eead4", borderColor: "rgba(20,184,166,0.3)",
                  backgroundColor: "rgba(20,184,166,0.08)",
                  display: { xs: "none", sm: "flex" },
                }}
                variant="outlined"
              />
              <IconButton size="small" onClick={handleLogout} title="Logout" sx={{ color: "#64748b", "&:hover": { color: "#fca5a5" } }}>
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
