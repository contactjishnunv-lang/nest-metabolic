import type { Metadata } from "next";
import { PatientDashboard } from "@/components/patient-dashboard";

export const metadata: Metadata = { title: "Patient dashboard demo", description: "A fictional demonstration of the Nest Metabolic patient experience." };

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const status = (await searchParams).status;
  return <PatientDashboard status={status === "loading" || status === "error" ? status : "ready"} />;
}
