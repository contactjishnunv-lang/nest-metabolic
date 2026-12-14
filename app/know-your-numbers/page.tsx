import type { Metadata } from "next";
import { KynTool } from "@/components/know-your-numbers/kyn-tool";
import { SavedResultsView } from "@/components/know-your-numbers/saved-results";
import { KYN_COPY as T } from "@/lib/know-your-numbers/copy.en";

export const metadata: Metadata = {
  title: "Know Your Numbers",
  description: "Check your BMI, waist, waist-to-hip and waist-to-height ratios and neck circumference against standard and Asian Indian reference values.",
};

export default function KnowYourNumbersPage() {
  return (
    <section className="section-shell kyn-page">
      <p className="eyebrow">Know your numbers</p>
      <h1>{T.title}</h1>
      <p className="lede">{T.intro}</p>
      <div className="kyn-page-tool">
        <KynTool variant="page" />
      </div>
      <div className="kyn-page-tool">
        <SavedResultsView />
      </div>
    </section>
  );
}
