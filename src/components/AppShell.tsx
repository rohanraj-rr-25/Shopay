"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Toolbar,
  Typography,
} from "@mui/material";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

import { clearStoredUser } from "@/lib/client-session";
import type { SessionUser } from "@/types";

type AppShellProps = {
  user: SessionUser | null;
  onLogout?: () => void;
  children: React.ReactNode;
  showAdminLink?: boolean;
  title?: string;
  subtitle?: string;
};

export function AppShell({
  user,
  onLogout,
  children,
  showAdminLink = true,
  title = "Shopay",
  subtitle = "Self Checkout Hub",
}: AppShellProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await signOut({ redirect: false });
    } finally {
      clearStoredUser();
      onLogout?.();
      router.refresh();
    }
  };

  const roleChipStyle: Record<string, { bg: string; color: string }> = {
    admin: { bg: "#ede7f6", color: "#4a148c" },
    guard: { bg: "#e3f2fd", color: "#0d47a1" },
    shopper: { bg: "#e8f5e9", color: "#1b5e20" },
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f3f2ef" }}>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: 1.5, minHeight: "52px !important", px: { xs: 2, md: 3 } }}>
          {/* Brand */}
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexGrow: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 34,
                height: 34,
                borderRadius: "6px",
                backgroundColor: "#0a66c2",
              }}
            >
              <StorefrontRoundedIcon sx={{ fontSize: 19, color: "#ffffff" }} />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontWeight: 700,
                  color: "rgba(0,0,0,0.9)",
                  lineHeight: 1.2,
                  fontSize: "1rem",
                }}
              >
                {title}
              </Typography>
              <Typography
                sx={{
                  color: "rgba(0,0,0,0.5)",
                  lineHeight: 1.1,
                  fontSize: "0.7rem",
                  display: { xs: "none", sm: "block" },
                }}
              >
                {subtitle}
              </Typography>
            </Box>
          </Box>

          {/* Right side */}
          {user ? (
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
              <Chip
                label={user.role.toUpperCase()}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: "0.65rem",
                  letterSpacing: "0.05em",
                  backgroundColor: roleChipStyle[user.role]?.bg ?? "#e3f2fd",
                  color: roleChipStyle[user.role]?.color ?? "#0d47a1",
                  border: "none",
                  height: 22,
                }}
              />
              <Typography
                sx={{
                  color: "rgba(0,0,0,0.7)",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  display: { xs: "none", sm: "block" },
                }}
              >
                {user.name}
              </Typography>
              {showAdminLink ? (
                <Button
                  component={Link}
                  href="/admin/login"
                  variant="text"
                  size="small"
                  sx={{ color: "rgba(0,0,0,0.6)", borderRadius: 2, fontSize: "0.83rem", fontWeight: 500 }}
                >
                  Admin
                </Button>
              ) : null}
              <Button
                variant="text"
                size="small"
                onClick={handleLogout}
                startIcon={<LogoutRoundedIcon sx={{ fontSize: 16 }} />}
                sx={{ color: "rgba(0,0,0,0.6)", borderRadius: 2, fontSize: "0.83rem", fontWeight: 500 }}
              >
                Sign out
              </Button>
            </Box>
          ) : showAdminLink ? (
            <Button
              component={Link}
              href="/admin/login"
              variant="text"
              size="small"
              sx={{ color: "rgba(0,0,0,0.6)", borderRadius: 2, fontSize: "0.83rem", fontWeight: 500 }}
            >
              Admin Login
            </Button>
          ) : null}
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {children}
      </Container>
    </Box>
  );
}
