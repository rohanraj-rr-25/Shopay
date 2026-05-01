"use client";

import { Stack } from "@mui/material";

import { AdminPanel } from "@/components/AdminPanel";
import { AppShell } from "@/components/AppShell";
import type { SessionUser } from "@/types";

export function AdminWorkspaceShell({ user }: { user: SessionUser }) {
  return (
    <AppShell
      user={user}
      showAdminLink={false}
      title="Admin Console"
      subtitle="Manage inventory, review low stock, and track store activity."
    >
      <Stack spacing={3}>
        <AdminPanel user={user} />
      </Stack>
    </AppShell>
  );
}
