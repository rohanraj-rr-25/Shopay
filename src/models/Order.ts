import { Schema, model, models } from "mongoose";

const OrderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, index: true },
    items: { type: [OrderItemSchema], required: true },
    total: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    paymentStatus: { type: String, required: true, default: "paid" },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    exitToken: { type: String, required: true, unique: true, index: true },
    exitStatus: {
      type: String,
      enum: ["active", "verified"],
      default: "active",
    },
    exitVerifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Order = models.Order || model("Order", OrderSchema);
