"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { CssBaseline, ThemeProvider, createTheme, alpha } from "@mui/material";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#14b8a6",
      light: "#5eead4",
      dark: "#0d9488",
    },
    secondary: {
      main: "#a78bfa",
      light: "#c4b5fd",
      dark: "#7c3aed",
    },
    background: {
      default: "#0a0e17",
      paper: "#111827",
    },
    error: {
      main: "#f87171",
    },
    warning: {
      main: "#fbbf24",
    },
    success: {
      main: "#34d399",
    },
    info: {
      main: "#60a5fa",
    },
    text: {
      primary: "#f1f5f9",
      secondary: "#94a3b8",
    },
    divider: "rgba(148, 163, 184, 0.12)",
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily:
      'var(--font-geist-sans), Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: "2.75rem",
      fontWeight: 800,
      letterSpacing: "-0.02em",
      lineHeight: 1.15,
    },
    h2: {
      fontSize: "2rem",
      fontWeight: 700,
      letterSpacing: "-0.01em",
      lineHeight: 1.2,
    },
    h3: {
      fontSize: "1.5rem",
      fontWeight: 700,
      letterSpacing: "-0.01em",
    },
    h4: {
      fontSize: "1.35rem",
      fontWeight: 700,
      letterSpacing: "-0.01em",
    },
    h5: {
      fontSize: "1.15rem",
      fontWeight: 700,
    },
    h6: {
      fontSize: "1rem",
      fontWeight: 700,
    },
    body1: {
      fontSize: "0.938rem",
      lineHeight: 1.65,
    },
    body2: {
      fontSize: "0.838rem",
      lineHeight: 1.6,
    },
    button: {
      fontWeight: 600,
      letterSpacing: "0.01em",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage:
            "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(20, 184, 166, 0.08), transparent)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          background: "rgba(17, 24, 39, 0.6)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(148, 163, 184, 0.08)",
          boxShadow:
            "0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.04)",
          transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow:
              "0 16px 48px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
            borderColor: "rgba(148, 163, 184, 0.15)",
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: "none" as const,
          fontWeight: 600,
          padding: "10px 24px",
          transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        },
        contained: {
          background: "linear-gradient(135deg, #14b8a6 0%, #0ea5e9 100%)",
          boxShadow: "0 4px 16px rgba(20, 184, 166, 0.3)",
          "&:hover": {
            background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)",
            boxShadow: "0 6px 24px rgba(20, 184, 166, 0.45)",
            transform: "translateY(-1px)",
          },
          "&:active": {
            transform: "translateY(0)",
          },
          "&.Mui-disabled": {
            background: "rgba(148, 163, 184, 0.15)",
            color: "rgba(148, 163, 184, 0.4)",
            boxShadow: "none",
          },
        },
        outlined: {
          borderColor: "rgba(20, 184, 166, 0.4)",
          color: "#5eead4",
          "&:hover": {
            borderColor: "#14b8a6",
            background: "rgba(20, 184, 166, 0.08)",
          },
        },
        text: {
          color: "#94a3b8",
          "&:hover": {
            background: "rgba(148, 163, 184, 0.08)",
            color: "#f1f5f9",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            transition: "all 0.25s ease",
            "& fieldset": {
              borderColor: "rgba(148, 163, 184, 0.15)",
              transition: "border-color 0.25s ease, box-shadow 0.25s ease",
            },
            "&:hover fieldset": {
              borderColor: "rgba(20, 184, 166, 0.4)",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#14b8a6",
              boxShadow: "0 0 0 3px rgba(20, 184, 166, 0.15)",
            },
          },
          "& .MuiInputLabel-root": {
            color: "#64748b",
            "&.Mui-focused": {
              color: "#14b8a6",
            },
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: 12,
          backdropFilter: "blur(12px)",
          border: "1px solid",
          ...(ownerState.severity === "success" &&
            ownerState.variant === "standard" && {
              backgroundColor: "rgba(52, 211, 153, 0.08)",
              borderColor: "rgba(52, 211, 153, 0.2)",
              color: "#6ee7b7",
            }),
          ...(ownerState.severity === "error" &&
            ownerState.variant === "standard" && {
              backgroundColor: "rgba(248, 113, 113, 0.08)",
              borderColor: "rgba(248, 113, 113, 0.2)",
              color: "#fca5a5",
            }),
          ...(ownerState.severity === "info" &&
            ownerState.variant === "standard" && {
              backgroundColor: "rgba(96, 165, 250, 0.08)",
              borderColor: "rgba(96, 165, 250, 0.2)",
              color: "#93bbfd",
            }),
          ...(ownerState.severity === "warning" &&
            ownerState.variant === "standard" && {
              backgroundColor: "rgba(251, 191, 36, 0.08)",
              borderColor: "rgba(251, 191, 36, 0.2)",
              color: "#fcd34d",
            }),
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          fontSize: "0.75rem",
        },
        outlined: {
          borderColor: "rgba(20, 184, 166, 0.4)",
          "&:hover": {
            backgroundColor: "rgba(20, 184, 166, 0.08)",
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "rgba(10, 14, 23, 0.7)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.08)",
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: "rgba(148, 163, 184, 0.1)",
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: "all 0.2s ease",
          "&:hover": {
            backgroundColor: "rgba(20, 184, 166, 0.1)",
            transform: "scale(1.1)",
          },
        },
      },
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ key: "mui" }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
