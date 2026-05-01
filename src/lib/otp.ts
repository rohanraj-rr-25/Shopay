import crypto from "node:crypto";
import nodemailer from "nodemailer";

import { apiError } from "@/lib/api";
import { env, isDevelopment, isProduction } from "@/lib/env";
import { OtpCode } from "@/models/OtpCode";
import type { Role } from "@/types";

const OTP_LENGTH = 6;

function signOtp(code: string) {
  return crypto
    .createHmac("sha256", env.NEXTAUTH_SECRET)
    .update(code)
    .digest("hex");
}

export function generateOtpCode() {
  const min = 10 ** (OTP_LENGTH - 1);
  const max = 10 ** OTP_LENGTH - 1;
  return String(crypto.randomInt(min, max + 1));
}

export function verifyOtpCode(code: string, digest: string) {
  return signOtp(code) === digest;
}

export async function enforceOtpRequestLimits(email: string, role: Role) {
  const record = await OtpCode.findOne({ email, role });

  if (!record) {
    return null;
  }

  const now = Date.now();
  const cooldownMs = env.OTP_COOLDOWN_SECONDS * 1000;
  const windowMs = env.OTP_REQUEST_WINDOW_MINUTES * 60 * 1000;

  if (record.lastRequestedAt && now - record.lastRequestedAt.getTime() < cooldownMs) {
    return apiError({
      code: "TOO_MANY_REQUESTS",
      message: `Please wait ${env.OTP_COOLDOWN_SECONDS} seconds before requesting another OTP.`,
      status: 429,
    });
  }

  if (
    record.windowStartedAt &&
    now - record.windowStartedAt.getTime() < windowMs &&
    record.requestCount >= env.OTP_MAX_REQUESTS_PER_WINDOW
  ) {
    return apiError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many OTP requests. Please wait a few minutes before trying again.",
      status: 429,
    });
  }

  return null;
}

export async function createOrRefreshOtp(params: {
  email: string;
  role: Role;
  code: string;
}) {
  const now = new Date();
  const windowMs = env.OTP_REQUEST_WINDOW_MINUTES * 60 * 1000;

  const existing = await OtpCode.findOne({ email: params.email, role: params.role });
  const shouldResetWindow =
    !existing?.windowStartedAt ||
    now.getTime() - existing.windowStartedAt.getTime() >= windowMs;

  const nextRequestCount = shouldResetWindow ? 1 : (existing?.requestCount ?? 0) + 1;

  await OtpCode.findOneAndUpdate(
    { email: params.email, role: params.role },
    {
      codeDigest: signOtp(params.code),
      expiresAt: new Date(now.getTime() + 5 * 60 * 1000),
      attempts: 0,
      requestCount: nextRequestCount,
      windowStartedAt: shouldResetWindow ? now : existing?.windowStartedAt ?? now,
      lastRequestedAt: now,
    },
    { upsert: true, returnDocument: "after" }
  );
}

export async function sendOtpEmail(email: string, code: string) {
  if (
    !env.SMTP_HOST ||
    !env.SMTP_PORT ||
    !env.SMTP_USER ||
    !env.SMTP_PASS ||
    !env.OTP_FROM_EMAIL
  ) {
    if (isProduction) {
      throw new Error("OTP email delivery is not configured.");
    }

    return { devOtp: code };
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: env.SMTP_SECURE === "true",
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    tls: isDevelopment
      ? {
          rejectUnauthorized: false,
        }
      : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });

  await transporter.sendMail({
    from: env.OTP_FROM_EMAIL,
    to: email,
    subject: "Your Self Checkout OTP",
    text: `Your OTP is ${code}. It expires in 5 minutes.`,
    html: `<p>Your OTP is <strong>${code}</strong>.</p><p>It expires in 5 minutes.</p>`,
  });

  return { devOtp: isDevelopment ? code : undefined };
}

export async function consumeOtp(params: {
  email: string;
  role: Role;
  otp: string;
}) {
  const record = await OtpCode.findOne({
    email: params.email,
    role: params.role,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    return {
      ok: false as const,
      response: apiError({
        code: "UNAUTHORIZED",
        message: "The OTP is invalid or has expired. Request a new one and try again.",
        status: 401,
      }),
    };
  }

  if (record.attempts >= env.OTP_MAX_VERIFY_ATTEMPTS) {
    return {
      ok: false as const,
      response: apiError({
        code: "TOO_MANY_REQUESTS",
        message: "Too many incorrect OTP attempts. Request a new OTP to continue.",
        status: 429,
      }),
    };
  }

  if (!verifyOtpCode(params.otp, record.codeDigest)) {
    record.attempts += 1;
    await record.save();

    return {
      ok: false as const,
      response: apiError({
        code: "UNAUTHORIZED",
        message: "The OTP you entered is incorrect.",
        status: 401,
      }),
    };
  }

  await OtpCode.deleteMany({ email: params.email, role: params.role });
  return { ok: true as const };
}
