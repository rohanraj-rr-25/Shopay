"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  MenuItem,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import KeyRoundedIcon from "@mui/icons-material/KeyRounded";
import { signIn } from "next-auth/react";

import { parseApiResponse } from "@/lib/api";
import type { LoginRole, SessionUser } from "@/types";

type LoginFormProps = {
  title: string;
  subtitle: string;
  allowedRoles: LoginRole[];
  defaultRole: LoginRole;
  onLogin: (user: SessionUser) => void;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const steps = ["Enter Details", "Verify OTP"];

export function LoginForm({
  title,
  subtitle,
  allowedRoles,
  defaultRole,
  onLogin,
}: LoginFormProps) {
  const [name, setName] = useState(defaultRole === "admin" ? "Store Admin" : "Aarav");
  const [email, setEmail] = useState(
    defaultRole === "admin" ? "admin@example.com" : "aarav@example.com"
  );
  const [role, setRole] = useState<LoginRole>(defaultRole);
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

  const validateBaseFields = () => {
    const nextFieldErrors: Record<string, string> = {};

    if (!name.trim()) {
      nextFieldErrors.name = "Name is required.";
    } else if (name.trim().length < 2) {
      nextFieldErrors.name = "Name must be at least 2 characters.";
    }

    if (!email.trim()) {
      nextFieldErrors.email = "Email is required.";
    } else if (!emailPattern.test(email.trim())) {
      nextFieldErrors.email = "Enter a valid email address.";
    }

    if (!allowedRoles.includes(role)) {
      nextFieldErrors.role = "This role is not available on this login page.";
    }

    setFieldErrors(nextFieldErrors);
    return Object.keys(nextFieldErrors).length === 0;
  };

  const validateOtp = () => {
    const nextFieldErrors: Record<string, string> = {};

    if (!otp.trim()) {
      nextFieldErrors.otp = "OTP is required.";
    } else if (!/^\d{6}$/.test(otp.trim())) {
      nextFieldErrors.otp = "OTP must be a 6-digit code.";
    }

    setFieldErrors((current) => ({ ...current, ...nextFieldErrors }));
    return Object.keys(nextFieldErrors).length === 0;
  };

  const validateRoleOnly = () => {
    if (allowedRoles.includes(role)) {
      setFieldErrors((current) => {
        const next = { ...current };
        delete next.role;
        return next;
      });
      return true;
    }

    setFieldErrors((current) => ({
      ...current,
      role: "This role is not available on this login page.",
    }));
    return false;
  };

  const requestOtp = async () => {
    setError(null);
    setMessage(null);
    setDevOtp("");

    if (!validateBaseFields()) {
      return;
    }

    try {
      setLoading(true);
      const data = await parseApiResponse<{
        devOtp?: string;
        message: string;
      }>(
        await fetch("/api/auth/request-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role,
          }),
        })
      );

      setMessage(data.message);
      setDevOtp(data.devOtp ?? "");
      setFieldErrors({});
      setActiveStep(1);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We could not send the OTP right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setError(null);
    setMessage(null);

    if (!googleEnabled) {
      setError("Google sign-in is not enabled for this environment.");
      return;
    }

    if (!validateRoleOnly()) {
      return;
    }

    await signIn("google", {
      callbackUrl: `/auth/google-complete?role=${role}`,
    });
  };

  const verifyOtp = async () => {
    setError(null);
    setMessage(null);

    const baseValid = validateBaseFields();
    const otpValid = validateOtp();

    if (!baseValid || !otpValid) {
      return;
    }

    try {
      setLoading(true);
      const data = await parseApiResponse<{ user: SessionUser }>(
        await fetch("/api/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role,
            otp: otp.trim(),
          }),
        })
      );

      setFieldErrors({});
      onLogin(data.user);
    } catch (verifyError) {
      setError(
        verifyError instanceof Error
          ? verifyError.message
          : "We could not verify that OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = useMemo(
    () => allowedRoles.map((value) => value[0].toUpperCase() + value.slice(1)).join(" / "),
    [allowedRoles]
  );

  return (
    <Card
      className="animate-fade-in-up"
      sx={{
        background: "rgba(17, 24, 39, 0.5)",
        backdropFilter: "blur(24px)",
      }}
    >
      <CardContent sx={{ p: { xs: 3, md: 4 } }}>
        <Stack spacing={3}>
          {/* Header */}
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 40,
                  height: 40,
                  borderRadius: "12px",
                  background: "rgba(20, 184, 166, 0.1)",
                  border: "1px solid rgba(20, 184, 166, 0.2)",
                }}
              >
                <KeyRoundedIcon sx={{ fontSize: 20, color: "#5eead4" }} />
              </Box>
              <Typography variant="h4">
                {title}
              </Typography>
            </Box>
            <Typography color="text.secondary" sx={{ mb: 1 }}>{subtitle}</Typography>
            <Chip
              label={`Available: ${roleLabel}`}
              size="small"
              variant="outlined"
              sx={{
                fontSize: "0.7rem",
                color: "text.secondary",
                borderColor: "rgba(148, 163, 184, 0.15)",
              }}
            />
          </Box>

          {/* Stepper */}
          <Stepper
            activeStep={activeStep}
            alternativeLabel
            sx={{
              "& .MuiStepLabel-label": {
                color: "text.secondary",
                fontSize: "0.8rem",
                "&.Mui-active": { color: "#5eead4" },
                "&.Mui-completed": { color: "#34d399" },
              },
              "& .MuiStepIcon-root": {
                color: "rgba(148, 163, 184, 0.2)",
                "&.Mui-active": { color: "#14b8a6" },
                "&.Mui-completed": { color: "#34d399" },
              },
            }}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Step 1: Identity fields */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              opacity: activeStep === 0 ? 1 : 0.5,
              transition: "opacity 0.3s ease",
            }}
          >
            <TextField
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={Boolean(fieldErrors.name)}
              helperText={fieldErrors.name}
              fullWidth
              disabled={activeStep > 0}
            />
            <TextField
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={Boolean(fieldErrors.email)}
              helperText={fieldErrors.email}
              fullWidth
              disabled={activeStep > 0}
            />
            {allowedRoles.length > 1 ? (
              <TextField
                select
                label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value as LoginRole)}
                error={Boolean(fieldErrors.role)}
                helperText={fieldErrors.role}
                sx={{ minWidth: 160 }}
                disabled={activeStep > 0}
              >
                {allowedRoles.map((allowedRole) => (
                  <MenuItem value={allowedRole} key={allowedRole}>
                    {allowedRole[0].toUpperCase() + allowedRole.slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            ) : null}
          </Stack>

          {/* Action buttons */}
          {activeStep === 0 ? (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button
                variant="contained"
                onClick={requestOtp}
                disabled={loading}
                startIcon={<LoginRoundedIcon />}
                sx={{ flexGrow: 1 }}
              >
                {loading ? "Sending…" : "Request OTP"}
              </Button>
              <Button
                variant="outlined"
                startIcon={<GoogleIcon />}
                onClick={signInWithGoogle}
                disabled={!googleEnabled}
                sx={{
                  borderColor: "rgba(148, 163, 184, 0.2)",
                  color: "text.secondary",
                  "&:hover": {
                    borderColor: "rgba(148, 163, 184, 0.4)",
                    backgroundColor: "rgba(148, 163, 184, 0.05)",
                  },
                }}
              >
                Google Auth
              </Button>
            </Stack>
          ) : null}

          {/* Step 2: OTP verification */}
          {activeStep >= 1 ? (
            <Box className="animate-fade-in-up">
              <Divider sx={{ mb: 3 }} />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="000000"
                  error={Boolean(fieldErrors.otp)}
                  helperText={fieldErrors.otp}
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: 6,
                      style: {
                        letterSpacing: "0.3em",
                        fontSize: "1.2rem",
                        fontWeight: 700,
                        textAlign: "center",
                      },
                    },
                  }}
                />
                <Button
                  variant="contained"
                  onClick={verifyOtp}
                  disabled={loading}
                  startIcon={<VerifiedRoundedIcon />}
                  sx={{ minWidth: 140 }}
                >
                  {loading ? "Verifying…" : "Verify"}
                </Button>
              </Stack>

              {/* Back link */}
              <Button
                variant="text"
                size="small"
                onClick={() => {
                  setActiveStep(0);
                  setOtp("");
                  setDevOtp("");
                  setMessage(null);
                  setError(null);
                }}
                sx={{ mt: 1.5, color: "text.secondary", fontSize: "0.78rem" }}
              >
                ← Change details or re-send OTP
              </Button>
            </Box>
          ) : null}

          {/* Feedback messages */}
          {message ? <Alert severity="success">{message}</Alert> : null}
          {devOtp ? (
            <Alert
              severity="info"
              sx={{
                fontFamily: "monospace",
                "& .MuiAlert-message": { fontWeight: 700 },
              }}
            >
              Dev OTP: {devOtp}
            </Alert>
          ) : null}
          {error ? <Alert severity="error">{error}</Alert> : null}
          {!googleEnabled && activeStep === 0 ? (
            <Alert severity="info">
              Google auth is disabled until client and secret values are added to your environment.
            </Alert>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
