"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";
import {
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import InventoryRoundedIcon from "@mui/icons-material/InventoryRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";

import { clearStoredUser } from "@/lib/client-session";
import type { SessionUser } from "@/types";
import { AdminPanel } from "@/components/AdminPanel";
import { AdminOrderHistoryPanel } from "@/components/AdminOrderHistoryPanel";

const SIDEBAR_WIDTH = 256;

const navItems = [
  { label: "Dashboard", icon: TrendingUpRoundedIcon, path: "/admin", panel: "dashboard" },
  { label: "Inventory", icon: InventoryRoundedIcon, path: "/admin", panel: "inventory" },
  { label: "Order History", icon: ReceiptLongRoundedIcon, path: "/admin/orders", panel: "orders" },
];

type AdminWorkspaceShellProps = { user: SessionUser };

export function AdminWorkspaceShell({ user }: AdminWorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  const activePanel = pathname === "/admin/orders" ? "orders" : "dashboard";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await signOut({ redirect: false });
    } finally {
      clearStoredUser();
      router.push("/");
    }
  };

  const sidebarContent = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", py: 2 }}>
      {/* Brand */}
      <Box sx={{ px: 3, pb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
          <Box
            sx={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: 36, height: 36, borderRadius: "10px",
              background: "linear-gradient(135deg, rgba(20,184,166,0.2), rgba(14,165,233,0.15))",
              border: "1px solid rgba(20,184,166,0.25)",
            }}
          >
            <StorefrontRoundedIcon sx={{ fontSize: 20, color: "#5eead4" }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: "0.95rem", color: "#f1f5f9", lineHeight: 1.2 }}>Shopay Admin</Typography>
            <Typography sx={{ fontSize: "0.7rem", color: "#64748b", lineHeight: 1 }}>Management Console</Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ mx: 2, mb: 1 }} />

      {/* Nav items */}
      <List sx={{ px: 1.5, flexGrow: 1 }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.panel === activePanel;
          return (
            <ListItemButton
              key={item.label}
              component={Link}
              href={item.path}
              onClick={() => setMobileOpen(false)}
              sx={{
                borderRadius: "12px",
                mb: 0.5,
                px: 1.75,
                py: 1.25,
                transition: "all 0.15s ease",
                background: isActive
                  ? "linear-gradient(135deg, rgba(20,184,166,0.15), rgba(14,165,233,0.1))"
                  : "transparent",
                border: isActive
                  ? "1px solid rgba(20,184,166,0.2)"
                  : "1px solid transparent",
                "&:hover": {
                  background: isActive
                    ? "linear-gradient(135deg, rgba(20,184,166,0.2), rgba(14,165,233,0.12))"
                    : "rgba(255,255,255,0.04)",
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Icon sx={{ fontSize: 20, color: isActive ? "#5eead4" : "#64748b", transition: "color 0.15s" }} />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    sx: {
                      fontSize: "0.88rem",
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? "#f1f5f9" : "#94a3b8",
                      transition: "color 0.15s",
                    },
                  },
                }}
              />
              {isActive && (
                <Box
                  sx={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: "linear-gradient(135deg, #14b8a6, #0ea5e9)",
                    boxShadow: "0 0 8px rgba(20,184,166,0.5)",
                  }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ mx: 2, mb: 2 }} />

      {/* User section */}
      <Box sx={{ px: 2 }}>
        <Box
          sx={{
            p: 2, borderRadius: "14px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(148,163,184,0.08)",
            mb: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <Box
              sx={{
                width: 32, height: 32, borderRadius: "50%",
                background: "linear-gradient(135deg, #14b8a6, #a78bfa)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.85rem", fontWeight: 800, color: "#fff", flexShrink: 0,
              }}
            >
              {user.name[0]?.toUpperCase()}
            </Box>
            <Box sx={{ overflow: "hidden" }}>
              <Typography sx={{ fontSize: "0.82rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.name}
              </Typography>
              <Typography sx={{ fontSize: "0.68rem", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.email}
              </Typography>
            </Box>
          </Box>
          <Chip
            label="ADMIN"
            size="small"
            sx={{
              fontSize: "0.65rem", fontWeight: 800, height: 18,
              color: "#c4b5fd", borderColor: "rgba(167,139,250,0.35)",
              backgroundColor: "rgba(167,139,250,0.1)",
              letterSpacing: "0.06em",
            }}
            variant="outlined"
          />
        </Box>

        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: "12px", px: 1.75, py: 1,
            color: "#94a3b8",
            "&:hover": { background: "rgba(248,113,113,0.08)", color: "#fca5a5" },
            transition: "all 0.15s",
          }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}>
            <LogoutRoundedIcon sx={{ fontSize: 18, color: "inherit" }} />
          </ListItemIcon>
          <ListItemText
            primary="Logout"
            slotProps={{ primary: { sx: { fontSize: "0.85rem", fontWeight: 600 } } }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Desktop permanent sidebar */}
      {!isMobile && (
        <Box
          component="nav"
          sx={{
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            position: "fixed",
            top: 0,
            left: 0,
            bottom: 0,
            zIndex: 100,
            background: "rgba(10,14,23,0.95)",
            backdropFilter: "blur(20px)",
            borderRight: "1px solid rgba(148,163,184,0.08)",
          }}
        >
          {sidebarContent}
        </Box>
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          variant="temporary"
          ModalProps={{ keepMounted: true }}
          slotProps={{
            paper: {
              sx: {
                width: SIDEBAR_WIDTH,
                background: "rgba(10,14,23,0.98)",
                backdropFilter: "blur(20px)",
                borderRight: "1px solid rgba(148,163,184,0.08)",
              },
            },
          }}
        >
          {sidebarContent}
        </Drawer>
      )}

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: isMobile ? 0 : `${SIDEBAR_WIDTH}px`,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top bar (mobile only) */}
        {isMobile && (
          <Box
            sx={{
              position: "sticky", top: 0, zIndex: 99,
              display: "flex", alignItems: "center", gap: 1.5,
              px: 2, py: 1.5,
              background: "rgba(10,14,23,0.9)",
              backdropFilter: "blur(20px)",
              borderBottom: "1px solid rgba(148,163,184,0.08)",
            }}
          >
            <IconButton size="small" onClick={() => setMobileOpen(true)} sx={{ color: "#94a3b8" }}>
              <MenuRoundedIcon />
            </IconButton>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <StorefrontRoundedIcon sx={{ fontSize: 18, color: "#5eead4" }} />
              <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }}>Shopay Admin</Typography>
            </Box>
          </Box>
        )}

        {/* Page content */}
        <Box sx={{ p: { xs: 2, sm: 3, lg: 4 }, flexGrow: 1 }}>
          {activePanel === "orders" ? (
            <AdminOrderHistoryPanel user={user} />
          ) : (
            <AdminPanel user={user} />
          )}
        </Box>
      </Box>
    </Box>
  );
}
