import type { Metadata } from "next";
import { MeasurementGuidePage } from "@/components/know-your-numbers/guide-page";
import { KYN_COPY as T } from "@/lib/know-your-numbers/copy.en";

export const metadata: Metadata = {
  title: "Measurement Guide",
  description: "How to measure your waist, hips, neck, height and weight accurately at home.",
};

export default function Page() {
  return (
    <section className="section-shell kyn-page">
      <p className="eyebrow">{T.guidePage.eyebrow}</p>
      <h1>{T.guidePage.title}</h1>
      <p className="lede">{T.guidePage.intro}</p>
      <div className="kyn-page-tool">
        <MeasurementGuidePage />
      </div>
    </section>
  );
}
