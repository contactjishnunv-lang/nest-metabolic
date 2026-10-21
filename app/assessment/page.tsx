import type { Metadata } from "next";
import { AssessmentForm } from "@/components/assessment-form";
import { getCarePlan } from "@/lib/care-plans";

export const metadata: Metadata = { title: "Metabolic assessment" };

export default async function Page({ searchParams }: { searchParams: Promise<{ plan?: string; service?: string }> }) {
  const { plan, service } = await searchParams;
  return <AssessmentForm initialPlan={getCarePlan(plan)} consultationMode={service === "initial-consultation"} />;
}
