"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#000000",
      light: "#333333",
      dark: "#000000",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#000000",
      light: "#333333",
      dark: "#000000",
      contrastText: "#ffffff",
    },
    background: {
      default: "#ffffff",
      paper: "#ffffff",
    },
    error: {
      main: "#000000",
      light: "#333333",
      dark: "#000000",
      contrastText: "#ffffff",
    },
    warning: {
      main: "#000000",
      light: "#333333",
      dark: "#000000",
      contrastText: "#ffffff",
    },
    success: {
      main: "#000000",
      light: "#333333",
      dark: "#000000",
      contrastText: "#ffffff",
    },
    info: {
      main: "#000000",
      light: "#333333",
      dark: "#000000",
      contrastText: "#ffffff",
    },
    text: {
      primary: "#000000",
      secondary: "rgba(0, 0, 0, 0.7)",
      disabled: "rgba(0, 0, 0, 0.38)",
    },
    divider: "#000000",
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily:
      '-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: {
      fontSize: "2.25rem",
      fontWeight: 800,
      letterSpacing: "-0.02em",
      lineHeight: 1.2,
      color: "#000000",
    },
    h2: {
      fontSize: "1.85rem",
      fontWeight: 800,
      letterSpacing: "-0.015em",
      lineHeight: 1.25,
      color: "#000000",
    },
    h3: {
      fontSize: "1.5rem",
      fontWeight: 700,
      lineHeight: 1.3,
      color: "#000000",
    },
    h4: {
      fontSize: "1.25rem",
      fontWeight: 700,
      color: "#000000",
    },
    h5: {
      fontSize: "1.05rem",
      fontWeight: 700,
      color: "#000000",
    },
    h6: {
      fontSize: "0.938rem",
      fontWeight: 700,
      color: "#000000",
    },
    body1: {
      fontSize: "0.938rem",
      lineHeight: 1.6,
      color: "#000000",
    },
    body2: {
      fontSize: "0.838rem",
      lineHeight: 1.55,
      color: "rgba(0, 0, 0, 0.75)",
    },
    button: {
      fontWeight: 700,
      letterSpacing: "0.02em",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#ffffff",
          color: "#000000",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          background: "#ffffff",
          border: "2px solid #000000",
          boxShadow: "none",
          transition: "all 0.2s ease-in-out",
          "&:hover": {
            boxShadow: "4px 4px 0px #000000",
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          textTransform: "none" as const,
          fontWeight: 700,
          padding: "8px 20px",
          fontSize: "0.9rem",
          transition: "all 0.15s ease",
          boxShadow: "none",
        },
        contained: {
          backgroundColor: "#000000",
          color: "#ffffff",
          border: "2px solid #000000",
          boxShadow: "none",
          "&:hover": {
            backgroundColor: "#ffffff",
            color: "#000000",
            borderColor: "#000000",
            boxShadow: "3px 3px 0px #000000",
          },
          "&.Mui-disabled": {
            backgroundColor: "rgba(0, 0, 0, 0.1)",
            color: "rgba(0, 0, 0, 0.4)",
            borderColor: "rgba(0, 0, 0, 0.2)",
          },
        },
        outlined: {
          borderColor: "#000000",
          borderWidth: 2,
          color: "#000000",
          "&:hover": {
            backgroundColor: "#000000",
            color: "#ffffff",
            borderColor: "#000000",
            borderWidth: 2,
          },
        },
        text: {
          color: "#000000",
          "&:hover": {
            backgroundColor: "rgba(0, 0, 0, 0.08)",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 6,
            backgroundColor: "#ffffff",
            fontSize: "0.938rem",
            color: "#000000",
            "& fieldset": {
              borderColor: "#000000",
              borderWidth: 1.5,
            },
            "&:hover fieldset": {
              borderColor: "#000000",
              borderWidth: 2,
            },
            "&.Mui-focused fieldset": {
              borderColor: "#000000",
              borderWidth: 2,
            },
          },
          "& .MuiInputLabel-root": {
            color: "#000000",
            fontSize: "0.938rem",
            "&.Mui-focused": {
              color: "#000000",
              fontWeight: 700,
            },
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          border: "2px solid #000000",
          fontSize: "0.875rem",
          backgroundColor: "#ffffff",
          color: "#000000",
        },
        icon: {
          color: "#000000",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 700,
          fontSize: "0.75rem",
          height: 26,
          backgroundColor: "#ffffff",
          color: "#000000",
          border: "1.5px solid #000000",
        },
        outlined: {
          borderColor: "#000000",
          color: "#000000",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#ffffff",
          color: "#000000",
          boxShadow: "none",
          borderBottom: "2px solid #000000",
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: "#000000",
          borderWidth: 1,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: "#000000",
          transition: "all 0.15s ease",
          "&:hover": {
            backgroundColor: "#000000",
            color: "#ffffff",
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          "&:hover": {
            backgroundColor: "rgba(0, 0, 0, 0.08)",
          },
          "&.Mui-selected": {
            backgroundColor: "#000000",
            color: "#ffffff",
            "&:hover": {
              backgroundColor: "#222222",
            },
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: "#ffffff",
          borderRight: "2px solid #000000",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 10,
          border: "2px solid #000000",
          boxShadow: "8px 8px 0px #000000",
          backgroundColor: "#ffffff",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#000000",
          color: "#ffffff",
          fontSize: "0.75rem",
          borderRadius: 4,
          border: "1px solid #000000",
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
