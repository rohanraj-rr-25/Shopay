import { z } from "zod";

import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { isAllowedAdminEmail, isAllowedGuardEmail, normalizeRoleForEmail } from "@/lib/authz";
import { connectToDatabase } from "@/lib/db";
import { consumeOtp } from "@/lib/otp";
import { setSessionUser } from "@/lib/session";
import { User } from "@/models/User";

const verifySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(["shopper", "guard", "admin"]),
  otp: z.string().length(6),
});

export async function POST(request: Request) {
  try {
    const body = verifySchema.parse(await request.json());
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

    const otpResult = await consumeOtp({
      email,
      role: body.role,
      otp: body.otp,
    });

    if (!otpResult.ok) {
      return otpResult.response;
    }

    const resolvedRole = normalizeRoleForEmail(email, body.role);

    const user = await User.findOneAndUpdate(
      { email },
      { $set: { name: body.name.trim(), email, role: resolvedRole } },
      { upsert: true, returnDocument: "after" }
    ).lean();

    if (!user) {
      return apiError({
        code: "SERVER_ERROR",
        message: "We could not create a session for this user.",
        status: 500,
      });
    }

    const sessionUser = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    await setSessionUser(sessionUser);

    return apiSuccess({ user: sessionUser });
  } catch (error) {
    return handleRouteError(error, "Unable to verify OTP right now.");
  }
}
