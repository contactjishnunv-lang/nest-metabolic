import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getVerifiedClaims, createClient } from "@/lib/supabase/server";
import { getPortalAccount } from "@/lib/portal/demo-session";
import { safeAuthDestination } from "@/lib/auth-destination";
import { databaseError } from "@/lib/portal/demo-store";
import { PatientOnboarding } from "@/components/patient-onboarding";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create your patient profile", robots: { index: false, follow: false } };

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeAuthDestination((await searchParams).next, "/assessment");
  const destination = next === "/onboarding" ? "/assessment" : next;
  if (!await getVerifiedClaims()) redirect(`/login?next=${encodeURIComponent("/onboarding?next=" + encodeURIComponent(destination))}`);
  const account = await getPortalAccount();
  if (account) {
    if (account.role !== "patient" || account.canSwitchDemoRoles) redirect("/portal");
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("patient_profile");
    if (error) databaseError(error);
    if (data) redirect(destination);
  } else {
    const supabase = await createClient();
    const { data, error } = await supabase.from("portal_accounts").select("active").eq("active", false).maybeSingle();
    if (error) databaseError(error);
    if (data) return <main className="section-shell">
      <h1>Portal access is inactive</h1>
      <p>Contact ObeNext operations if you need your access restored.</p>
      <form method="post" action="/auth/signout"><button className="button secondary">Log out</button></form>
    </main>;
  }
  return <PatientOnboarding destination={destination}/>;
}
