import { z } from "zod";

import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { isAllowedAdminEmail, isAllowedGuardEmail } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { createOrRefreshOtp, enforceOtpRequestLimits, generateOtpCode, sendOtpEmail } from "@/lib/otp";
import { User } from "@/models/User";

const requestSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(["shopper", "guard", "admin"]),
});

export async function POST(request: Request) {
  try {
    const body = requestSchema.parse(await request.json());

    await connectToDatabase();

    const email = body.email.trim().toLowerCase();

    if (body.role === "admin" && !isAllowedAdminEmail(email)) {
      return apiError({
        code: "FORBIDDEN",
        message: "This email is not authorized for admin access.",
        status: 403,
      });
    }

    if (body.role === "guard" && !isAllowedGuardEmail(email)) {
      return apiError({
        code: "FORBIDDEN",
        message: "This email is not authorized for guard access.",
        status: 403,
      });
    }

    const rateLimitError = await enforceOtpRequestLimits(email, body.role);
    if (rateLimitError) {
      return rateLimitError;
    }

    await User.updateOne(
      { email },
      { $set: { name: body.name.trim(), email, role: body.role } },
      { upsert: true }
    );

    const code = generateOtpCode();

    await createOrRefreshOtp({ email, role: body.role, code });

    const delivery = await sendOtpEmail(email, code);

    return apiSuccess({
      devOtp: delivery.devOtp,
      message: "OTP generated successfully. It will expire in 5 minutes.",
    });

  } catch (error) {
    return handleRouteError(error, "Unable to request OTP right now.");
  }
}