import { redirect } from "next/navigation";
import { getVerifiedClaims } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  if (!await getVerifiedClaims()) redirect("/login?next=/portal");
  return children;
}
