import { NextRequest } from "next/server";

import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models/Product";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const code = request.nextUrl.searchParams.get("code");

    if (code) {
      if (!code.trim()) {
        return apiError({
          code: "BAD_REQUEST",
          message: "A product code is required.",
          status: 400,
        });
      }

      const product = await Product.findOne({ code }).lean();

      if (!product) {
        return apiError({
          code: "NOT_FOUND",
          message: "No product was found for that QR or SKU.",
          status: 404,
        });
      }

      return apiSuccess({ product });
    }

    const products = await Product.find().sort({ category: 1, name: 1 }).lean();
    return apiSuccess({ products });
  } catch (error) {
    return handleRouteError(error, "Unable to fetch products right now.");
  }
}
