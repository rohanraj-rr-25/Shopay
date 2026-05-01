"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";
import { signOut } from "next-auth/react";

import { AppShell } from "@/components/AppShell";
import { parseApiResponse } from "@/lib/api";
import { setStoredUser } from "@/lib/client-session";
import type { LoginRole, SessionUser } from "@/types";

const validRoles: LoginRole[] = ["shopper", "guard", "admin"];

export default function GoogleCompletePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  const role = useMemo(() => {
    const requestedRole = searchParams.get("role");
    return validRoles.includes(requestedRole as LoginRole)
      ? (requestedRole as LoginRole)
      : "shopper";
  }, [searchParams]);

  useEffect(() => {
    const oauthError = searchParams.get("error");

    if (oauthError) {
      setError("Google sign-in was cancelled or failed. Please try again.");
      return;
    }

    let active = true;

    void (async () => {
      try {
        const data = await parseApiResponse<{
          user: SessionUser;
          redirectTo: string;
        }>(
          await fetch("/api/auth/google/complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role }),
          })
        );

        if (!active) {
          return;
        }

        setStoredUser(data.user);
        router.replace(data.redirectTo);
      } catch (completionError) {
        await signOut({ redirect: false });

        if (!active) {
          return;
        }

        setError(
          completionError instanceof Error
            ? completionError.message
            : "Google sign-in could not be completed."
        );
      }
    })();

    return () => {
      active = false;
    };
  }, [role, router, searchParams]);

  return (
    <AppShell
      user={null}
      showAdminLink={false}
      title="Google Sign-In"
      subtitle="Finishing your sign-in and loading the correct workspace."
    >
      <Stack spacing={3} sx={{ maxWidth: 720, mx: "auto" }}>
        <Box
          className="hero-gradient animate-fade-in-up"
          sx={{ p: { xs: 3, md: 5 } }}
        >
          <Typography
            variant="h3"
            className="gradient-text"
            sx={{ mb: 1 }}
          >
            Completing Google sign-in
          </Typography>
          <Typography sx={{ color: "text.secondary" }}>
            We're creating your local session and sending you to the right portal.
          </Typography>
        </Box>

        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <Box
            className="animate-fade-in"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              py: 3,
              px: 3,
              borderRadius: "16px",
              background: "rgba(17, 24, 39, 0.5)",
              border: "1px solid rgba(148, 163, 184, 0.08)",
            }}
          >
            <CircularProgress size={28} sx={{ color: "#14b8a6" }} />
            <Typography color="text.secondary">Please wait a moment...</Typography>
          </Box>
        )}
      </Stack>
    </AppShell>
  );
}
