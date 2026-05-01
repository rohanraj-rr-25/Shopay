import { GuardWorkspaceShell } from "@/components/GuardWorkspaceShell";
import { requireRolePage } from "@/lib/page-auth";

export default async function GuardPage() {
  const user = await requireRolePage("guard", "/guard/login");
  return <GuardWorkspaceShell user={user} />;
}
