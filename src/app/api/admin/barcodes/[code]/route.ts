import { NextRequest } from "next/server";

import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models/Product";
import { renderEan13Png } from "@/lib/barcode";
import { apiError, handleRouteError } from "@/lib/api";

/**
 * GET /api/admin/barcodes/[code]
 *
 * Returns a PNG image of the EAN-13 barcode for the given product SKU code.
 * Used by the admin label-print dialog.
 *
 * Query params:
 *   scale  - bwip-js scale factor (default 3)
 *   height - bar height in mm (default 12)
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    const { code } = await params;

    await connectToDatabase();
    const product = await Product.findOne({ code: code.toUpperCase() }).lean();

    if (!product) {
      return apiError({
        code: "NOT_FOUND",
        message: "No product found for that code.",
        status: 404,
      });
    }

    if (!product.barcode) {
      return apiError({
        code: "NOT_FOUND",
        message: "This product does not have a barcode yet. Re-save the product to generate one.",
        status: 404,
      });
    }

    const png = await renderEan13Png(product.barcode, { scale: 3, height: 14 });

    return new Response(new Uint8Array(png), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  } catch (error) {
    return handleRouteError(error, "Unable to render barcode right now.");
  }
}
