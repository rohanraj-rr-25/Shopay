"use client";

import { Stack } from "@mui/material";

import { AppShell } from "@/components/AppShell";
import { GuardPanel } from "@/components/GuardPanel";
import type { SessionUser } from "@/types";

export function GuardWorkspaceShell({ user }: { user: SessionUser }) {
  return (
    <AppShell
      user={user}
      showAdminLink={false}
      title="Guard Verification"
      subtitle="Validate exit QR tokens and complete purchase verification."
    >
      <Stack spacing={3}>
        <GuardPanel user={user} />
      </Stack>
    </AppShell>
  );
}
