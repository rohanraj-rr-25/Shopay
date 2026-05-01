import { apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { env } from "@/lib/env";
import { shouldUseRazorpay } from "@/lib/payments";

export async function GET() {
  try {
    const auth = await requireRole(["shopper", "admin"]);
    if (!auth.ok) return auth.response;

    const razorpayEnabled = shouldUseRazorpay();

    return apiSuccess({
      provider: razorpayEnabled ? "razorpay" : "unconfigured",
      razorpayAvailable: razorpayEnabled,
      razorpayKeyId: razorpayEnabled ? env.RAZORPAY_KEY_ID : null,
    });
  } catch (error) {
    return handleRouteError(error, "Unable to load payment configuration.");
  }
}
