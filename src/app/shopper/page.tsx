import { ShopperWorkspaceShell } from "@/components/ShopperWorkspaceShell";
import { requireRolePage } from "@/lib/page-auth";

export default async function ShopperPage() {
  const user = await requireRolePage("shopper", "/shopper/login");
  return <ShopperWorkspaceShell user={user} />;
}
