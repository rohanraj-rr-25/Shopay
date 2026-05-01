import crypto from "node:crypto";

import { z } from "zod";

import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { requireRole } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { isProduction } from "@/lib/env";
import { Order } from "@/models/Order";
import { assertPaymentModeAvailable } from "@/lib/payments";
import { Product } from "@/models/Product";

const orderSchema = z.object({
  paymentMethod: z.string().min(2),
  items: z
    .array(
      z.object({
        productId: z.string(),
        code: z.string(),
        name: z.string(),
        price: z.number(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

export async function POST(request: Request) {
  try {
    const auth = await requireRole(["shopper", "admin"]);
    if (!auth.ok) {
      return auth.response;
    }

    const body = orderSchema.parse(await request.json());
    const paymentModeError = assertPaymentModeAvailable();
    if (paymentModeError) {
      return paymentModeError;
    }

    await connectToDatabase();

    if (body.items.length === 0) {
      return apiError({
        code: "BAD_REQUEST",
        message: "Your cart is empty. Add at least one item before checkout.",
        status: 400,
      });
    }

    const createOrder = async (useTransaction: boolean) => {
      let order: Awaited<ReturnType<typeof Order.create>>[number] | null = null;
      const session = useTransaction ? await Product.db.startSession() : null;

      try {
        const run = async () => {
          for (const item of body.items) {
            const query = Product.findOne({ code: item.code });
            const product = session ? await query.session(session) : await query;

            if (!product) {
              throw new Error(`NOT_FOUND:${item.name} is no longer available in inventory.`);
            }

            if (product.stock < item.quantity) {
              throw new Error(`CONFLICT:${item.name} only has ${product.stock} unit(s) left.`);
            }
          }

          for (const item of body.items) {
            const update = Product.updateOne({ code: item.code }, { $inc: { stock: -item.quantity } });
            if (session) {
              await update.session(session);
            } else {
              await update;
            }
          }

          const total = body.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
          const orderNumber = `SCO-${Date.now().toString().slice(-6)}`;
          const exitToken = crypto.randomBytes(16).toString("hex");

          const payload = {
            orderNumber,
            customerName: auth.user.name,
            customerEmail: auth.user.email,
            items: body.items,
            total,
            paymentMethod: body.paymentMethod,
            paymentStatus: "paid",
            exitToken,
            exitStatus: "active",
          };

          if (session) {
            const createdOrders = await Order.create([payload], { session });
            order = createdOrders[0];
          } else {
            order = await Order.create(payload);
          }
        };

        if (session) {
          await session.withTransaction(run);
        } else {
          await run();
        }
      } finally {
        if (session) {
          await session.endSession();
        }
      }

      return order;
    };

    let order: Awaited<ReturnType<typeof Order.create>>[number] | null = null;

    try {
      order = await createOrder(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const transactionUnsupported =
        message.includes("Transaction numbers are only allowed") ||
        message.includes("replica set") ||
        message.includes("standalone");

      if (!transactionUnsupported || isProduction) {
        throw error;
      }

      order = await createOrder(false);
    }

    if (!order) {
      return apiError({
        code: "SERVER_ERROR",
        message: "The order could not be created.",
        status: 500,
      });
    }

    return apiSuccess({ order: order.toObject() }, 201);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("NOT_FOUND:")) {
      return apiError({
        code: "NOT_FOUND",
        message: error.message.replace("NOT_FOUND:", ""),
        status: 404,
      });
    }

    if (error instanceof Error && error.message.startsWith("CONFLICT:")) {
      return apiError({
        code: "CONFLICT",
        message: error.message.replace("CONFLICT:", ""),
        status: 409,
      });
    }

    return handleRouteError(error, "Unable to create the order right now.");
  }
}
