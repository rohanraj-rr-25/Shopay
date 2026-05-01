import Razorpay from "razorpay";
import crypto from "node:crypto";

import { apiError } from "@/lib/api";
import { env, isProduction } from "@/lib/env";

export function assertPaymentModeAvailable() {
  if (env.PAYMENT_MODE === "mock" && isProduction && env.ALLOW_MOCK_PAYMENTS !== "true") {
    return apiError({
      code: "FORBIDDEN",
      message:
        "Mock payments are disabled in production. Configure a real payment provider before going live.",
      status: 503,
    });
  }

  if (env.PAYMENT_MODE === "razorpay" && (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET)) {
    return apiError({
      code: "SERVER_ERROR",
      message: "Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your environment.",
      status: 503,
    });
  }

  return null;
}

export function getRazorpayInstance() {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials not configured.");
  }
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

export async function createRazorpayOrder(amountInPaise: number, receiptId: string) {
  const rzp = getRazorpayInstance();
  const order = await rzp.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: receiptId,
  });
  return order;
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  if (!env.RAZORPAY_KEY_SECRET) return false;
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");
  return expectedSignature === razorpaySignature;
}
