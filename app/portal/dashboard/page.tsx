import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPortalSession, rolePath } from "@/lib/portal/demo-session";

export const metadata: Metadata = { title: "Patient dashboard demo", description: "A fictional demonstration of the Nest Metabolic patient experience." };

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const session = await getPortalSession();
  if (session) redirect(rolePath(session.role));
  await searchParams;
  redirect("/portal");
}
