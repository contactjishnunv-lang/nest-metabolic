import type { Metadata } from "next";
import { DemoLogin } from "@/components/portal/demo-login";
import { isPortalDemoEnabled } from "@/lib/portal/demo-session";

export const metadata: Metadata = { title: "Care operations portal demo", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function PortalEntryPage() {
  return <DemoLogin enabled={isPortalDemoEnabled()}/>;
}
