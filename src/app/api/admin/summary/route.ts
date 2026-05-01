import { apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";

export async function GET() {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    await connectToDatabase();

    const [revenueResult, totalOrders, lowStockItems, activeExitQrs] = await Promise.all([
      Order.aggregate([
        { $group: { _id: null, revenue: { $sum: "$total" } } },
      ]),
      Order.countDocuments(),
      Product.countDocuments({ stock: { $lt: 10 } }),
      Order.countDocuments({ exitStatus: "active" }),
    ]);

    const revenue = revenueResult.length > 0 ? revenueResult[0].revenue : 0;

    return apiSuccess({
      summary: {
        revenue,
        totalOrders,
        activeExitQrs,
        lowStockItems,
      },
    });
  } catch (error) {
    return handleRouteError(error, "Unable to fetch analytics right now.");
  }
}
