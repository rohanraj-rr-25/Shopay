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

  return null;
}
