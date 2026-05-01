"use client";

import { Stack } from "@mui/material";

import { AppShell } from "@/components/AppShell";
import { ShopperPanel } from "@/components/ShopperPanel";
import type { SessionUser } from "@/types";

export function ShopperWorkspaceShell({ user }: { user: SessionUser }) {
  return (
    <AppShell
      user={user}
      showAdminLink={false}
      title="Shopper Checkout"
      subtitle="Scan items, pay, and generate a verified exit QR."
    >
      <Stack spacing={3}>
        <ShopperPanel user={user} />
      </Stack>
    </AppShell>
  );
}
