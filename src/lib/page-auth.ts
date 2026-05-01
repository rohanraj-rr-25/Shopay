import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/session";
import type { Role, SessionUser } from "@/types";

export async function requireAdminPage(): Promise<SessionUser> {
  const user = await getSessionUser();

  if (!user || user.role !== "admin") {
    redirect("/admin/login");
  }

  return user;
}

export async function requireRolePage(role: Role, loginPath: string): Promise<SessionUser> {
  const user = await getSessionUser();

  if (!user || user.role !== role) {
    redirect(loginPath);
  }

  return user;
}
