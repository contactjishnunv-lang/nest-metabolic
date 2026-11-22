import type { Metadata } from "next";
import { DemoLogin } from "@/components/portal/demo-login";
import { getPortalAccount, isPortalDemoEnabled, rolePath } from "@/lib/portal/demo-session";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Care operations portal demo", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PortalEntryPage() {
  const account = await getPortalAccount();
  if (!account) redirect("/onboarding");
  if (account && (!account.canSwitchDemoRoles || !isPortalDemoEnabled())) redirect(rolePath(account.role));
  return <DemoLogin enabled={isPortalDemoEnabled() && Boolean(account?.canSwitchDemoRoles)} unassigned={!account}/>;
}
