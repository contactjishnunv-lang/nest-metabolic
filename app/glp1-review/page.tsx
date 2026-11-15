import type { Metadata } from "next";
import { Glp1Questionnaire } from "@/components/glp1-questionnaire";

export const metadata: Metadata = {
  title: "GLP-1 Pharmacist Review Demonstration",
  description: "A non-live demonstration of Nest Metabolic's GLP-1 pharmacist information and consultation-preparation questionnaire.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Glp1Questionnaire />;
}
