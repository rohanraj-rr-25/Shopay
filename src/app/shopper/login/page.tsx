"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, Stack, Typography } from "@mui/material";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";

import { AppShell } from "@/components/AppShell";
import { LoginForm } from "@/components/LoginForm";
import { getStoredUser, setStoredUser } from "@/lib/client-session";
import type { SessionUser } from "@/types";

export default function ShopperLoginPage() {
  const router = useRouter();
  const currentUser = getStoredUser();

  useEffect(() => {
    if (currentUser?.role === "shopper") {
      router.replace("/shopper");
    }
  }, [currentUser, router]);

  const handleLogin = (user: SessionUser) => {
    setStoredUser(user);
    router.push("/shopper");
  };

  return (
    <AppShell
      user={null}
      showAdminLink={false}
      title="Shopper Portal"
      subtitle="Sign in to scan items and complete a self-checkout purchase."
    >
      <Stack spacing={3} sx={{ maxWidth: 720, mx: "auto" }}>
        {/* Hero banner */}
        <Box
          className="hero-gradient animate-fade-in-up"
          sx={{ p: { xs: 3, md: 5 } }}
        >
          <Box
            className="animate-float"
            sx={{
              display: "inline-flex",
              p: 1.5,
              borderRadius: "14px",
              background: "rgba(20, 184, 166, 0.15)",
              border: "1px solid rgba(20, 184, 166, 0.25)",
              mb: 2.5,
            }}
          >
            <ShoppingCartRoundedIcon sx={{ fontSize: 28, color: "#5eead4" }} />
          </Box>
          <Typography
            variant="h2"
            className="gradient-text"
            sx={{ mb: 1 }}
          >
            Shopper Login
          </Typography>
          <Typography sx={{ color: "text.secondary", maxWidth: 500 }}>
            Sign in to build your cart, complete checkout, and receive your exit QR code for gate verification.
          </Typography>
        </Box>

        <LoginForm
          title="Shopper Sign In"
          subtitle="Use OTP for local testing. Google auth can also be enabled for shopper sign-in."
          allowedRoles={["shopper"]}
          defaultRole="shopper"
          onLogin={handleLogin}
        />
      </Stack>
    </AppShell>
  );
}
