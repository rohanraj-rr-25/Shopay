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
  title = "Self Checkout Hub",
  subtitle = "Shopper, guard, and admin workflows in one place",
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

  const roleColors: Record<string, string> = {
    admin: "#a78bfa",
    guard: "#60a5fa",
    shopper: "#5eead4",
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: "rgba(10, 14, 23, 0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.08)",
        }}
      >
        <Toolbar sx={{ gap: 1.5 }}>
          {/* Brand */}
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "center",
              flexGrow: 1,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 36,
                height: 36,
                borderRadius: "10px",
                background: "linear-gradient(135deg, rgba(20, 184, 166, 0.15), rgba(14, 165, 233, 0.1))",
                border: "1px solid rgba(20, 184, 166, 0.2)",
              }}
            >
              <StorefrontRoundedIcon sx={{ fontSize: 20, color: "#5eead4" }} />
            </Box>
            <Box>
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 700,
                  color: "#f1f5f9",
                  lineHeight: 1.2,
                  fontSize: "0.95rem",
                }}
              >
                {title}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", lineHeight: 1.2, display: { xs: "none", sm: "block" } }}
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
                  fontSize: "0.68rem",
                  letterSpacing: "0.05em",
                  color: roleColors[user.role] ?? "#5eead4",
                  borderColor: roleColors[user.role] ?? "#5eead4",
                  backgroundColor: `${roleColors[user.role] ?? "#5eead4"}15`,
                }}
                variant="outlined"
              />
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", display: { xs: "none", sm: "block" } }}
              >
                {user.name}
              </Typography>
              {showAdminLink ? (
                <Button
                  component={Link}
                  href="/admin/login"
                  variant="text"
                  size="small"
                  sx={{ color: "text.secondary" }}
                >
                  Admin
                </Button>
              ) : null}
              <Button
                variant="text"
                size="small"
                onClick={handleLogout}
                startIcon={<LogoutRoundedIcon sx={{ fontSize: 16 }} />}
                sx={{ color: "text.secondary" }}
              >
                Logout
              </Button>
            </Box>
          ) : showAdminLink ? (
            <Button
              component={Link}
              href="/admin/login"
              variant="text"
              size="small"
              sx={{ color: "text.secondary" }}
            >
              Admin Login
            </Button>
          ) : null}
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {children}
      </Container>
    </Box>
  );
}
