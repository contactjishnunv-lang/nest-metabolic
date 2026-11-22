import type { Metadata } from "next";
import { AssessmentForm } from "@/components/assessment-form";
import { getCarePlan } from "@/lib/care-plans";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getVerifiedClaims, createClient } from "@/lib/supabase/server";
import { getPortalAccount } from "@/lib/portal/demo-session";
import { databaseError } from "@/lib/portal/demo-store";
import type { OnboardingInput } from "@/lib/intake";

export const metadata: Metadata = { title: "Metabolic assessment", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ plan?: string; service?: string }> }) {
  const { plan, service } = await searchParams;
  const query = new URLSearchParams();
  if (getCarePlan(plan)) query.set("plan", plan!);
  if (service === "initial-consultation") query.set("service", service);
  const next = "/assessment" + (query.size ? "?" + query.toString() : "");
  if (!await getVerifiedClaims()) redirect(`/login?next=${encodeURIComponent(next)}`);
  const account = await getPortalAccount();
  if (!account) redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  if (account.role !== "patient" || account.canSwitchDemoRoles) return <section className="section-shell"><h1>Use an individual patient account</h1><p>The assessment saves information to your own patient profile. Staff and shared demo accounts can review assessments from their assigned workspace.</p><Link className="button primary" href="/portal">Open your workspace</Link></section>;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("patient_profile");
  if (error) databaseError(error);
  if (!data) redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  return <AssessmentForm initialPlan={getCarePlan(plan)} consultationMode={service === "initial-consultation"} profile={data as unknown as OnboardingInput}/>;
}
