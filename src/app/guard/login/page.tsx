"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, Stack, Typography } from "@mui/material";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";

import { AppShell } from "@/components/AppShell";
import { LoginForm } from "@/components/LoginForm";
import { getStoredUser, setStoredUser } from "@/lib/client-session";
import type { SessionUser } from "@/types";

export default function GuardLoginPage() {
  const router = useRouter();
  const currentUser = getStoredUser();

  useEffect(() => {
    if (currentUser?.role === "guard") {
      router.replace("/guard");
    }
  }, [currentUser, router]);

  const handleLogin = (user: SessionUser) => {
    setStoredUser(user);
    router.push("/guard");
  };

  return (
    <AppShell
      user={null}
      showAdminLink={false}
      title="Guard Portal"
      subtitle="Sign in to verify exit QR tokens and inspect purchased items."
    >
      <Stack spacing={3} sx={{ maxWidth: 720, mx: "auto" }}>
        {/* Hero banner */}
        <Box
          className="hero-gradient animate-fade-in-up"
          sx={{
            p: { xs: 3, md: 5 },
            background: "linear-gradient(135deg, rgba(96, 165, 250, 0.12) 0%, rgba(167, 139, 250, 0.1) 100%)",
            borderColor: "rgba(96, 165, 250, 0.15)",
          }}
        >
          <Box
            className="animate-float"
            sx={{
              display: "inline-flex",
              p: 1.5,
              borderRadius: "14px",
              background: "rgba(96, 165, 250, 0.15)",
              border: "1px solid rgba(96, 165, 250, 0.25)",
              mb: 2.5,
            }}
          >
            <ShieldRoundedIcon sx={{ fontSize: 28, color: "#93bbfd" }} />
          </Box>
          <Typography
            variant="h2"
            sx={{
              mb: 1,
              background: "linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Guard Login
          </Typography>
          <Typography sx={{ color: "text.secondary", maxWidth: 500 }}>
            Sign in to scan exit QR tokens and verify completed purchases at the checkpoint.
          </Typography>
        </Box>

        <LoginForm
          title="Guard Sign In"
          subtitle="Use OTP for local testing. Only authorized guard accounts can access this workspace."
          allowedRoles={["guard"]}
          defaultRole="guard"
          onLogin={handleLogin}
        />
      </Stack>
    </AppShell>
  );
}
