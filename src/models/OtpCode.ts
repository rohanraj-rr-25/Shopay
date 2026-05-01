import { Schema, model, models } from "mongoose";

const OtpCodeSchema = new Schema(
  {
    email: { type: String, required: true, index: true },
    role: {
      type: String,
      enum: ["shopper", "guard", "admin"],
      required: true,
    },
    codeDigest: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, required: true, default: 0 },
    requestCount: { type: Number, required: true, default: 1 },
    windowStartedAt: { type: Date, required: true, default: Date.now },
    lastRequestedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

OtpCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpCode = models.OtpCode || model("OtpCode", OtpCodeSchema);
