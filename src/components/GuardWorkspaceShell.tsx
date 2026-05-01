"use client";

import type { SessionUser } from "@/types";
import { GuardPanel } from "@/components/GuardPanel";

export function GuardWorkspaceShell({ user }: { user: SessionUser }) {
  return <GuardPanel user={user} />;
}
