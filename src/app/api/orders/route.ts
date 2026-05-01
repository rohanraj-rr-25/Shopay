import { apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/models/Order";

export async function GET(request: Request) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.ok) return auth.response;

    await connectToDatabase();

    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") ?? "20", 10)));
    const search = url.searchParams.get("search")?.trim() ?? "";
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");

    const filter: Record<string, unknown> = {};
    if (search) {
      filter.$or = [
        { customerEmail: { $regex: search, $options: "i" } },
        { orderNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) (filter.createdAt as Record<string, unknown>).$gte = new Date(startDate);
      if (endDate) (filter.createdAt as Record<string, unknown>).$lte = new Date(endDate + "T23:59:59.999Z");
    }

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);

    return apiSuccess({ orders, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleRouteError(error, "Unable to fetch orders.");
  }
}
