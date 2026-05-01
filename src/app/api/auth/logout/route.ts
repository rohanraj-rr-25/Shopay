import { apiSuccess } from "@/lib/api";
import { clearSessionUser } from "@/lib/session";

export async function POST() {
  await clearSessionUser();
  return apiSuccess({ message: "Logged out successfully." });
}
