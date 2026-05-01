import { Schema, model, models } from "mongoose";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true, index: true },
    barcode: { type: String, unique: true, sparse: true, index: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
    category: { type: String, required: true },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Product = models.Product || model("Product", ProductSchema);
