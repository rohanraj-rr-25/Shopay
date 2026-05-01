import { apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/models/Order";

export async function GET() {
  try {
    const auth = await requireRole(["shopper"]);
    if (!auth.ok) return auth.response;

    await connectToDatabase();

    const orders = await Order.find({ customerEmail: auth.user.email })
      .sort({ createdAt: -1 })
      .lean();

    return apiSuccess({ orders });
  } catch (error) {
    return handleRouteError(error, "Unable to fetch your orders.");
  }
}
