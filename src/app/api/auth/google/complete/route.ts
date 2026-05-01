import { getServerSession } from "next-auth";
import { z } from "zod";

import { apiError, apiSuccess, handleRouteError } from "@/lib/api";
import { canUseRole, normalizeRoleForEmail } from "@/lib/authz";
import { authOptions } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { setSessionUser } from "@/lib/session";
import { User } from "@/models/User";
import type { Role } from "@/types";

const completeSchema = z.object({
  role: z.enum(["shopper", "guard", "admin"]),
});

const redirects: Record<Role, string> = {
  shopper: "/shopper",
  guard: "/guard",
  admin: "/admin",
};

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return apiError({
        code: "UNAUTHORIZED",
        message: "Google sign-in session was not found. Please try again.",
        status: 401,
      });
    }

    const body = completeSchema.parse(await request.json());
    const email = session.user.email.trim().toLowerCase();
    const name = session.user.name?.trim() || email.split("@")[0] || "User";

    if (!canUseRole(email, body.role)) {
      return apiError({
        code: "FORBIDDEN",
        message: `This Google account is not authorized for ${body.role} access.`,
        status: 403,
      });
    }

    await connectToDatabase();

    const resolvedRole = normalizeRoleForEmail(email, body.role);
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { email, name, role: resolvedRole } },
      { upsert: true, returnDocument: "after" }
    ).lean();

    if (!user) {
      return apiError({
        code: "SERVER_ERROR",
        message: "We could not create a local session for this Google account.",
        status: 500,
      });
    }

    const sessionUser = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role as Role,
    };

    await setSessionUser(sessionUser);

    return apiSuccess({
      user: sessionUser,
      redirectTo: redirects[sessionUser.role],
    });
  } catch (error) {
    return handleRouteError(error, "Unable to complete Google sign-in right now.");
  }
}
