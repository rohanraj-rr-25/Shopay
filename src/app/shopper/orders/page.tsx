import { ShopperOrdersPanel } from "@/components/ShopperOrdersPanel";
import { requireRolePage } from "@/lib/page-auth";

export default async function ShopperOrdersPage() {
  const user = await requireRolePage("shopper", "/shopper/login");
  return <ShopperOrdersPanel user={user} />;
}
