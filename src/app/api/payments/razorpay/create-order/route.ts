import { z } from "zod";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { createRazorpayOrder } from "@/lib/payments";
import { env } from "@/lib/env";

const bodySchema = z.object({
  amount: z.number().positive(), // amount in paise
  receipt: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const auth = await requireRole(["shopper", "admin"]);
    if (!auth.ok) return auth.response;

    if (env.PAYMENT_MODE !== "razorpay") {
      return apiError({
        code: "BAD_REQUEST",
        message: "Razorpay is not the configured payment mode.",
        status: 400,
      });
    }

    const body = bodySchema.parse(await request.json());
    const order = await createRazorpayOrder(body.amount, body.receipt);

    return apiSuccess({
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: env.RAZORPAY_KEY_ID ?? "",
    });
  } catch (error) {
    return handleRouteError(error, "Unable to create payment order.");
  }
}
