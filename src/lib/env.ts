import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MONGODB_URI: z.string().optional(),
  NEXTAUTH_URL: z.string().optional(),
  NEXTAUTH_SECRET: z.string().min(16, "NEXTAUTH_SECRET must be at least 16 characters."),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),
  NEXT_PUBLIC_GOOGLE_AUTH_ENABLED: z.enum(["true", "false"]).default("false"),
  ALLOW_IN_MEMORY_DB: z.enum(["true", "false"]).default("false"),
  ADMIN_EMAILS: z.string().default(""),
  GUARD_EMAILS: z.string().default(""),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: z.enum(["true", "false"]).default("false"),
  OTP_FROM_EMAIL: z.string().optional(),
  OTP_COOLDOWN_SECONDS: z.coerce.number().int().positive().default(60),
  OTP_MAX_REQUESTS_PER_WINDOW: z.coerce.number().int().positive().default(5),
  OTP_REQUEST_WINDOW_MINUTES: z.coerce.number().int().positive().default(15),
  OTP_MAX_VERIFY_ATTEMPTS: z.coerce.number().int().positive().default(5),
  PAYMENT_MODE: z.enum(["mock", "razorpay"]).default("mock"),
  ALLOW_MOCK_PAYMENTS: z.enum(["true", "false"]).default("false"),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().optional(),
  SEED_SECRET: z.string().optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  throw new Error(
    `Invalid environment configuration: ${parsedEnv.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ")}`
  );
}

export const env = parsedEnv.data;

export const isProduction = env.NODE_ENV === "production";
export const isDevelopment = env.NODE_ENV === "development";

export function parseEmailList(value: string) {
  return new Set(
    value
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );
}

export const adminEmails = parseEmailList(env.ADMIN_EMAILS);
export const guardEmails = parseEmailList(env.GUARD_EMAILS);

if (isProduction) {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required in production.");
  }

  if (!env.NEXTAUTH_URL) {
    throw new Error("NEXTAUTH_URL is required in production.");
  }

  if (env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true") {
    if (!env.AUTH_GOOGLE_ID || !env.AUTH_GOOGLE_SECRET) {
      throw new Error(
        "AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET are required when Google auth is enabled."
      );
    }
  }

  if (
    !env.SMTP_HOST ||
    !env.SMTP_PORT ||
    !env.SMTP_USER ||
    !env.SMTP_PASS ||
    !env.OTP_FROM_EMAIL
  ) {
    throw new Error(
      "SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and OTP_FROM_EMAIL are required in production for OTP delivery."
    );
  }
}
