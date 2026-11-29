import type { Metadata } from "next";
import { Glp1Questionnaire } from "@/components/glp1-questionnaire";

export const metadata: Metadata = {
  title: "GLP-1 Expert Review",
  description: "Preview Nest Metabolic's GLP-1 Expert Review questionnaire and consultation options.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Glp1Questionnaire />;
}
