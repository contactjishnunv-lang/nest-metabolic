import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PortalWorkspace } from "@/components/portal/portal-workspace";
import { getPortalSession, isPortalDemoEnabled, isPortalRole, rolePath } from "@/lib/portal/demo-session";
import { getPortalSnapshot } from "@/lib/portal/snapshot";

export const metadata: Metadata = {
  title: "Care operations portal demo",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PortalRolePage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!isPortalRole(role)) notFound();
  if (!isPortalDemoEnabled()) redirect("/portal");

  const session = await getPortalSession();
  if (!session) redirect("/portal");
  if (session.role !== role) redirect(rolePath(session.role));

  return <PortalWorkspace initialSnapshot={getPortalSnapshot(session)}/>;
}
