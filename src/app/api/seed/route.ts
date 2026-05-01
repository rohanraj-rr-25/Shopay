import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { env, isProduction } from "@/lib/env";
import { connectToDatabase } from "@/lib/db";
import { demoProducts } from "@/lib/demo-data";
import { Product } from "@/models/Product";

export async function POST(request: Request) {
  try {
    if (isProduction) {
      const seedSecret = request.headers.get("x-seed-secret");

      if (!env.SEED_SECRET || seedSecret !== env.SEED_SECRET) {
        return apiError({
          code: "FORBIDDEN",
          message: "Seed access is disabled in production without a valid seed secret.",
          status: 403,
        });
      }
    }

    await connectToDatabase();

    for (const product of demoProducts) {
      await Product.updateOne({ code: product.code }, { $setOnInsert: product }, { upsert: true });
    }

    return apiSuccess({ message: "Demo products are ready." });
  } catch (error) {
    return handleRouteError(error, "Unable to initialize demo inventory right now.");
  }
}
