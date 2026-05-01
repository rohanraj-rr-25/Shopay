"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, Stack, Typography } from "@mui/material";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";

import { AppShell } from "@/components/AppShell";
import { LoginForm } from "@/components/LoginForm";
import { getStoredUser, setStoredUser } from "@/lib/client-session";
import type { SessionUser } from "@/types";

export default function AdminLoginPage() {
  const router = useRouter();
  const currentUser = getStoredUser();

  useEffect(() => {
    if (currentUser?.role === "admin") {
      router.replace("/admin");
    }
  }, [currentUser, router]);

  const handleLogin = (user: SessionUser) => {
    setStoredUser(user);
    router.push("/admin");
  };

  return (
    <AppShell
      user={null}
      showAdminLink={false}
      title="Admin Portal"
      subtitle="Sign in to manage inventory and review store analytics."
    >
      <Stack spacing={3} sx={{ maxWidth: 720, mx: "auto" }}>
        {/* Hero banner */}
        <Box
          className="hero-gradient animate-fade-in-up"
          sx={{
            p: { xs: 3, md: 5 },
            background: "linear-gradient(135deg, rgba(167, 139, 250, 0.12) 0%, rgba(236, 72, 153, 0.08) 100%)",
            borderColor: "rgba(167, 139, 250, 0.15)",
          }}
        >
          <Box
            className="animate-float"
            sx={{
              display: "inline-flex",
              p: 1.5,
              borderRadius: "14px",
              background: "rgba(167, 139, 250, 0.15)",
              border: "1px solid rgba(167, 139, 250, 0.25)",
              mb: 2.5,
            }}
          >
            <AdminPanelSettingsRoundedIcon sx={{ fontSize: 28, color: "#c4b5fd" }} />
          </Box>
          <Typography
            variant="h2"
            sx={{
              mb: 1,
              background: "linear-gradient(135deg, #a78bfa 0%, #ec4899 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Admin Login
          </Typography>
          <Typography sx={{ color: "text.secondary", maxWidth: 500 }}>
            Access the admin console for inventory management, analytics, and store configuration.
          </Typography>
        </Box>

        <LoginForm
          title="Admin Sign In"
          subtitle="Use OTP for local testing. Google auth can also be enabled for admins once environment keys are configured."
          allowedRoles={["admin"]}
          defaultRole="admin"
          onLogin={handleLogin}
        />
      </Stack>
    </AppShell>
  );
}
