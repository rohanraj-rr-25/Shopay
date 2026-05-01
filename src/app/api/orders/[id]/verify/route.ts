import { z } from "zod";

import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/models/Order";

const verifySchema = z.object({
  guardEmail: z.string().email(),
});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireRole(["guard", "admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    await connectToDatabase();
    verifySchema.parse(await request.json());
    const { id } = await context.params;

    if (!id?.trim()) {
      return apiError({
        code: "BAD_REQUEST",
        message: "An order id is required for verification.",
        status: 400,
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return apiError({
        code: "NOT_FOUND",
        message: "This order could not be found.",
        status: 404,
      });
    }

    if (order.exitStatus === "verified") {
      return apiError({
        code: "CONFLICT",
        message: "This exit QR has already been verified and deactivated.",
        status: 409,
      });
    }

    order.exitStatus = "verified";
    order.exitVerifiedAt = new Date();
    await order.save();

    return apiSuccess({ order: order.toObject() });
  } catch (error) {
    return handleRouteError(error, "Unable to verify this order right now.");
  }
}
