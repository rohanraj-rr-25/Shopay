import { apiError } from "@/lib/api";
import { adminEmails, guardEmails } from "@/lib/env";
import { getSessionUser } from "@/lib/session";
import type { Role } from "@/types";

export async function requireSessionUser() {
  const user = await getSessionUser();

  if (!user) {
    return {
      ok: false as const,
      response: apiError({
        code: "UNAUTHORIZED",
        message: "You must be signed in to perform this action.",
        status: 401,
      }),
    };
  }

  return { ok: true as const, user };
}

export async function requireRole(roles: Role[]) {
  const sessionResult = await requireSessionUser();

  if (!sessionResult.ok) {
    return sessionResult;
  }

  if (!roles.includes(sessionResult.user.role)) {
    return {
      ok: false as const,
      response: apiError({
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action.",
        status: 403,
      }),
    };
  }

  return sessionResult;
}

export function isAllowedAdminEmail(email: string) {
  return adminEmails.has(email.trim().toLowerCase());
}

export function isAllowedGuardEmail(email: string) {
  if (guardEmails.size === 0) {
    return true;
  }

  return guardEmails.has(email.trim().toLowerCase());
}

export function normalizeRoleForEmail(email: string, requestedRole: Role): Role {
  const normalizedEmail = email.trim().toLowerCase();

  if (requestedRole === "admin") {
    return isAllowedAdminEmail(normalizedEmail) ? "admin" : "shopper";
  }

  if (requestedRole === "guard") {
    return isAllowedGuardEmail(normalizedEmail) ? "guard" : "shopper";
  }

  return "shopper";
}

export function canUseRole(email: string, requestedRole: Role) {
  const normalizedEmail = email.trim().toLowerCase();

  if (requestedRole === "admin") {
    return isAllowedAdminEmail(normalizedEmail);
  }

  if (requestedRole === "guard") {
    return isAllowedGuardEmail(normalizedEmail);
  }

  return true;
}
