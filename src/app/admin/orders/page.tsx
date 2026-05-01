import { AdminOrderHistoryPanel } from "@/components/AdminOrderHistoryPanel";
import { requireAdminPage } from "@/lib/page-auth";

export default async function AdminOrdersPage() {
  const user = await requireAdminPage();
  return <AdminOrderHistoryPanel user={user} />;
}
