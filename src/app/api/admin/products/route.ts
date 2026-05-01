import { z } from "zod";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models/Product";
import { generateEan13 } from "@/lib/barcode";

const updateProductSchema = z.object({
  _id: z.string(),
  name: z.string(),
  code: z.string(),
  category: z.string(),
  image: z.string().optional().default(""),
  price: z.number(),
  stock: z.number().int().min(0),
});

const createProductSchema = z.object({
  name: z.string().min(1, "Product name is required."),
  code: z
    .string()
    .min(1, "SKU code is required.")
    .regex(/^[A-Z0-9][A-Z0-9\-]*$/, "Code must be uppercase letters, digits, and hyphens (e.g. SKU-ITEM)."),
  price: z.number().positive("Price must be greater than zero."),
  stock: z.number().int().min(0, "Stock cannot be negative."),
  category: z.string().min(1, "Category is required."),
  image: z
    .string()
    .optional()
    .default("")
    .refine(
      (val) => val === "" || (() => { try { new URL(val); return true; } catch { return false; } })(),
      "Image must be a valid URL or left empty."
    ),
});

const deleteProductSchema = z.object({
  _id: z.string().min(1, "Product ID is required."),
});

export async function GET() {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    await connectToDatabase();
    const products = await Product.find().sort({ category: 1, name: 1 }).lean();
    return apiSuccess({ products });
  } catch (error) {
    return handleRouteError(error, "Unable to load admin products right now.");
  }
}

// Update an existing product
export async function POST(request: Request) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    const body = updateProductSchema.parse(await request.json());
    await connectToDatabase();

    const updatedProduct = await Product.findByIdAndUpdate(body._id, {
      stock: body.stock,
      price: body.price,
      name: body.name,
      category: body.category,
      image: body.image,
    });

    if (!updatedProduct) {
      return apiError({
        code: "NOT_FOUND",
        message: "That product could not be found for updating.",
        status: 404,
      });
    }

    return apiSuccess({ message: "Product updated successfully." });
  } catch (error) {
    return handleRouteError(error, "Unable to update that product right now.");
  }
}

// Create a new product
export async function PUT(request: Request) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    const body = createProductSchema.parse(await request.json());
    await connectToDatabase();

    const existingProduct = await Product.findOne({ code: body.code });
    if (existingProduct) {
      return apiError({
        code: "CONFLICT",
        message: `A product with code "${body.code}" already exists.`,
        status: 409,
      });
    }

    // Auto-generate a unique EAN-13 barcode (in-store 2xx prefix range)
    let barcode: string;
    let attempts = 0;
    do {
      barcode = generateEan13();
      const collision = await Product.findOne({ barcode }).lean();
      if (!collision) break;
      attempts++;
      if (attempts > 20) {
        throw new Error("Could not generate a unique barcode. Please try again.");
      }
    } while (true);

    const product = await Product.create({ ...body, barcode });

    return apiSuccess({ product: product.toObject(), message: "Product created successfully." }, 201);
  } catch (error) {
    return handleRouteError(error, "Unable to create that product right now.");
  }
}

// Delete a product
export async function DELETE(request: Request) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    const body = deleteProductSchema.parse(await request.json());
    await connectToDatabase();

    const deletedProduct = await Product.findByIdAndDelete(body._id);

    if (!deletedProduct) {
      return apiError({
        code: "NOT_FOUND",
        message: "That product could not be found for deletion.",
        status: 404,
      });
    }

    return apiSuccess({ message: "Product deleted successfully." });
  } catch (error) {
    return handleRouteError(error, "Unable to delete that product right now.");
  }
}
