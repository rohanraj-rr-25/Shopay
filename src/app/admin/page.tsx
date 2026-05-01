import { AdminWorkspaceShell } from "@/components/AdminWorkspaceShell";
import { requireAdminPage } from "@/lib/page-auth";

export default async function AdminPage() {
  const user = await requireAdminPage();

  return <AdminWorkspaceShell user={user} />;
}
