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
              width: 36, height: 36, borderRadius: "6px",
              bgcolor: "#000000", color: "#ffffff",
            }}
          >
            <StorefrontRoundedIcon sx={{ fontSize: 20, color: "#ffffff" }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 900, fontSize: "0.95rem", color: "#000000", lineHeight: 1.2 }}>Shopay Admin</Typography>
            <Typography sx={{ fontSize: "0.7rem", color: "rgba(0,0,0,0.6)", fontWeight: 600, lineHeight: 1 }}>Console</Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ mx: 2, mb: 1, borderColor: "#000000", borderWidth: 1 }} />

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
                borderRadius: "6px",
                mb: 0.75,
                px: 1.75,
                py: 1.25,
                transition: "all 0.15s ease",
                bgcolor: isActive ? "#000000" : "transparent",
                color: isActive ? "#ffffff" : "#000000",
                border: "1.5px solid #000000",
                "&:hover": {
                  bgcolor: isActive ? "#222222" : "rgba(0,0,0,0.06)",
                  color: isActive ? "#ffffff" : "#000000",
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Icon sx={{ fontSize: 20, color: isActive ? "#ffffff" : "#000000" }} />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    sx: {
                      fontSize: "0.88rem",
                      fontWeight: isActive ? 800 : 600,
                      color: isActive ? "#ffffff" : "#000000",
                    },
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ mx: 2, mb: 2, borderColor: "#000000", borderWidth: 1 }} />

      {/* User section */}
      <Box sx={{ px: 2 }}>
        <Box
          sx={{
            p: 2, borderRadius: "8px",
            bgcolor: "#ffffff",
            border: "1.5px solid #000000",
            mb: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <Box
              sx={{
                width: 32, height: 32, borderRadius: "4px",
                bgcolor: "#000000", color: "#ffffff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.85rem", fontWeight: 900, flexShrink: 0,
              }}
            >
              {user.name[0]?.toUpperCase()}
            </Box>
            <Box sx={{ overflow: "hidden" }}>
              <Typography sx={{ fontSize: "0.85rem", fontWeight: 800, color: "#000000", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.name}
              </Typography>
              <Typography sx={{ fontSize: "0.7rem", color: "rgba(0,0,0,0.6)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600 }}>
                {user.email}
              </Typography>
            </Box>
          </Box>
          <Chip
            label="ADMIN"
            size="small"
            sx={{
              fontSize: "0.68rem", fontWeight: 900, height: 20,
              color: "#000000", borderColor: "#000000",
              backgroundColor: "#ffffff",
              letterSpacing: "0.06em",
              border: "1.5px solid #000000",
            }}
            variant="outlined"
          />
        </Box>

        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: "6px", px: 1.75, py: 1,
            color: "#000000", border: "1.5px solid #000000",
            "&:hover": { bgcolor: "#000000", color: "#ffffff" },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}>
            <LogoutRoundedIcon sx={{ fontSize: 18, color: "inherit" }} />
          </ListItemIcon>
          <ListItemText
            primary="Logout"
            slotProps={{ primary: { sx: { fontSize: "0.85rem", fontWeight: 700 } } }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#ffffff", color: "#000000" }}>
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
            bgcolor: "#ffffff",
            borderRight: "2px solid #000000",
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
                bgcolor: "#ffffff",
                borderRight: "2px solid #000000",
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
              bgcolor: "#ffffff",
              borderBottom: "2px solid #000000",
            }}
          >
            <IconButton size="small" onClick={() => setMobileOpen(true)} sx={{ color: "#000000" }}>
              <MenuRoundedIcon />
            </IconButton>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <StorefrontRoundedIcon sx={{ fontSize: 18, color: "#000000" }} />
              <Typography sx={{ fontWeight: 800, fontSize: "0.9rem" }}>Shopay Admin</Typography>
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
