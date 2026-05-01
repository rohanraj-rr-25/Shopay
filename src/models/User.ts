import { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    role: {
      type: String,
      enum: ["shopper", "guard", "admin"],
      required: true,
      default: "shopper",
    },
  },
  { timestamps: true }
);

export const User = models.User || model("User", UserSchema);
