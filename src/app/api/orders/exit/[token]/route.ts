import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/models/Order";

export async function GET(_: Request, context: { params: Promise<{ token: string }> }) {
  try {
    const auth = await requireRole(["guard", "admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    await connectToDatabase();
    const { token } = await context.params;

    if (!token?.trim()) {
      return apiError({
        code: "BAD_REQUEST",
        message: "An exit token is required.",
        status: 400,
      });
    }

    const order = await Order.findOne({ exitToken: token }).lean();

    if (!order) {
      return apiError({
        code: "NOT_FOUND",
        message: "That exit QR could not be found.",
        status: 404,
      });
    }

    return apiSuccess({ order });
  } catch (error) {
    return handleRouteError(error, "Unable to fetch the exit order right now.");
  }
}
