import { redirect } from "next/navigation";
import { getPortalAccount } from "@/lib/portal/demo-session";

export default async function FounderPage() {
  const account = await getPortalAccount();
  redirect(account?.role === "admin" ? "/portal/admin" : "/portal");
}
