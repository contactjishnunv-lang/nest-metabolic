"use client";

import { ChevronDown, FileCheck2, ReceiptIndianRupee, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useState, type CSSProperties } from "react";

type MedicinePriceRow = {
  id: string;
  medicine: string;
  note?: string;
  ingredient: string;
  manufacturer: string;
  weeklyCost: string;
  fourWeekCost: string;
  fourWeekCostRupees: number;
};

const medicinePriceRows: MedicinePriceRow[] = [
  { id: "semanat", medicine: "Semanat", ingredient: "Semaglutide", manufacturer: "Natco Pharma", weeklyCost: "~₹325", fourWeekCost: "₹1,290", fourWeekCostRupees: 1290 },
  { id: "glipiq", medicine: "GLIPIQ", ingredient: "Semaglutide", manufacturer: "Glenmark Pharma", weeklyCost: "₹325", fourWeekCost: "₹1,300", fourWeekCostRupees: 1300 },
  { id: "semasize", medicine: "Semasize", ingredient: "Semaglutide", manufacturer: "Alkem Laboratories", weeklyCost: "₹450", fourWeekCost: "₹1,800", fourWeekCostRupees: 1800 },
  { id: "obeda", medicine: "Obeda", ingredient: "Semaglutide", manufacturer: "Dr. Reddy’s Laboratories", weeklyCost: "₹1,050", fourWeekCost: "₹4,200", fourWeekCostRupees: 4200 },
  { id: "ozempic", medicine: "Ozempic", ingredient: "Semaglutide", manufacturer: "Novo Nordisk", weeklyCost: "₹1,415", fourWeekCost: "₹5,660", fourWeekCostRupees: 5660 },
  { id: "wegovy", medicine: "Wegovy", note: "1.7 mg example", ingredient: "Semaglutide", manufacturer: "Novo Nordisk", weeklyCost: "₹3,000", fourWeekCost: "₹12,000", fourWeekCostRupees: 12000 },
  { id: "mounjaro", medicine: "Mounjaro", ingredient: "Tirzepatide", manufacturer: "Eli Lilly", weeklyCost: "~₹3,281", fourWeekCost: "₹13,125", fourWeekCostRupees: 13125 },
];

const careOptions = [
  { id: "assessment", name: "Initial Assessment", detail: "One-time assessment", priceRupees: 499, medicinePeriods: 1 },
  { id: "nest-start", name: "ObeNext Start", detail: "1-month care program", priceRupees: 3999, medicinePeriods: 1 },
  { id: "nest-progress", name: "ObeNext Progress", detail: "3-month care program", priceRupees: 10999, medicinePeriods: 3 },
] as const;

const informationCards = [
  { icon: FileCheck2, tone: "warm", title: "Prescription only", body: "These medicines require a valid prescription from a registered medical practitioner." },
  { icon: ReceiptIndianRupee, tone: "green", title: "Prices vary", body: "Costs may vary by strength, presentation, pack, pharmacy and location." },
  { icon: ShieldCheck, tone: "blue", title: "Medicine cost is separate", body: "Medicine costs are in addition to consultation and membership fees." },
] as const;

export function MedicinePriceComparison() {
  return <section className="medicine-price-section" aria-labelledby="medicine-price-title">
    <div className="section-shell medicine-price-shell">
      <header className="medicine-price-hero">
        <div className="medicine-price-intro">
          <span className="medicine-price-accent" aria-hidden="true" />
          <p className="eyebrow">Historical cost guide</p>
          <h2 id="medicine-price-title">Explore GLP-1 Medicine Costs in India</h2>
          <p className="lede">Compare popular GLP-1 medicines and get a clearer view of indicative costs when planning treatment.</p>
          <p className="medicine-price-review-note"><ShieldCheck />Internal preview for legal and clinical review. This is not a pharmacy catalogue.</p>
        </div>

        <figure className="medicine-price-visual" aria-label="Generic illustration of two medicine pens and a vial on a clinical display plinth">
          <div className="medicine-visual-halo" aria-hidden="true" />
          <div className="medicine-visual-leaf leaf-one" aria-hidden="true" />
          <div className="medicine-visual-leaf leaf-two" aria-hidden="true" />
          <div className="medicine-visual-plinth plinth-back" aria-hidden="true" />
          <div className="medicine-visual-plinth plinth-front" aria-hidden="true" />
          <div className="medicine-visual-pen pen-one" aria-hidden="true"><span /><i /></div>
          <div className="medicine-visual-pen pen-two" aria-hidden="true"><span /><i /></div>
          <div className="medicine-visual-vial" aria-hidden="true"><span /><i /></div>
          <figcaption>Generic clinical illustration. No medicine brand or official packaging is represented.</figcaption>
        </figure>
      </header>

      <section className="medicine-price-card" aria-labelledby="medicine-comparison-title">
        <header className="medicine-price-card-head">
          <div><p className="eyebrow">Reference table</p><h3 id="medicine-comparison-title">GLP-1 Medicine Price Comparison</h3></div>
        </header>

        <div className="medicine-price-table-wrap">
          <table className="medicine-price-table" aria-describedby="medicine-price-safety-note">
            <caption>Historical weekly and four-week GLP-1 medicine cost references</caption>
            <thead><tr><th scope="col">Medicine</th><th scope="col">Active ingredient</th><th scope="col">Manufacturer</th><th scope="col">Weekly cost <small>Approx.</small></th><th scope="col">4-week cost <small>Approx.</small></th></tr></thead>
            <tbody>{medicinePriceRows.map((row, index) => <tr key={row.medicine} style={{ "--medicine-row": index } as CSSProperties}>
              <th scope="row"><span>{row.medicine}</span>{row.note && <small>{row.note}</small>}</th>
              <td>{row.ingredient}</td><td>{row.manufacturer}</td><td className="medicine-weekly-cost">{row.weeklyCost}</td><td><strong>{row.fourWeekCost}</strong></td>
            </tr>)}</tbody>
          </table>

          <div className="medicine-price-mobile-list" aria-label="Historical medicine price comparison">
            {medicinePriceRows.map((row, index) => <article key={row.medicine} style={{ "--medicine-row": index } as CSSProperties}>
              <header><div><span>{row.medicine}</span>{row.note && <small>{row.note}</small>}</div><strong>{row.fourWeekCost}<small>per 4 weeks</small></strong></header>
              <dl><div><dt>Active ingredient</dt><dd>{row.ingredient}</dd></div><div><dt>Manufacturer</dt><dd>{row.manufacturer}</dd></div><div><dt>Weekly cost</dt><dd>{row.weeklyCost}</dd></div></dl>
            </article>)}
          </div>
        </div>
        <p className="medicine-price-safety" id="medicine-price-safety-note">Medication suitability, exact product choice and actual pharmacy pricing must be confirmed by your treating doctor and an independent licensed pharmacy. Products shown are not presented as interchangeable.</p>
      </section>

      <div className="medicine-price-info-grid">
        {informationCards.map(({ icon: Icon, tone, title, body }) => <article className={`medicine-price-info-card is-${tone}`} key={title}>
          <span><Icon /></span><div><h3>{title}</h3><p>{body}</p></div>
        </article>)}
      </div>
    </div>
  </section>;
}

export function MedicineCostCalculator() {
  const [selectedCareId, setSelectedCareId] = useState("assessment");
  const [selectedMedicineId, setSelectedMedicineId] = useState("semasize");
  const selectedCare = careOptions.find(({ id }) => id === selectedCareId) ?? careOptions[0];
  const selectedMedicine = medicinePriceRows.find(({ id }) => id === selectedMedicineId) ?? medicinePriceRows[2];
  const estimatedMedicineCost = selectedMedicine.fourWeekCostRupees * selectedCare.medicinePeriods;
  const estimatedTotal = selectedCare.priceRupees + estimatedMedicineCost;
  const medicinePeriodLabel = selectedCare.medicinePeriods === 1
    ? "One 4-week medicine reference"
    : `${selectedCare.medicinePeriods} × 4-week medicine references`;

  return <section className="medicine-price-section medicine-calculator-section" aria-labelledby="medicine-budget-example-title" style={{ position: "relative", isolation: "isolate", overflow: "hidden", borderTop: 0, background: "#0c3b0f" }}>
    <Image className="medicine-calculator-background" src="/pricing-calculator-background.png" alt="" fill sizes="100vw" style={{ zIndex: 0, objectFit: "cover", objectPosition: "center" }} />
    <div className="medicine-calculator-overlay" aria-hidden="true" />
    <div className="section-shell medicine-price-shell" style={{ position: "relative", zIndex: 2 }}>
      <div
        className="medicine-budget-example"
        style={{
          background: "rgba(255, 255, 255, .3)",
          boxShadow: "0 30px 80px rgba(5,32,7, .25), inset 0 1px 0 rgba(255, 255, 255, .72)",
          backdropFilter: "blur(10px) saturate(120%)",
          WebkitBackdropFilter: "blur(10px) saturate(120%)",
        }}
      >
        <header>
          <p className="eyebrow">Illustrative cost calculator</p>
          <h3 id="medicine-budget-example-title">Estimate care and medicine together</h3>
          <p suppressHydrationWarning>
            Choose an ObeNext care option and a historical four-week medicine reference. For ObeNext Progress, the medicine estimate covers three four-week periods.
          </p>
        </header>
        <div className="medicine-budget-equation" aria-label="Illustrative care and medicine cost calculator">
          <div className="medicine-budget-term is-care">
            <span>ObeNext care option</span>
            <label className="medicine-budget-select-label">
              <span>Choose assessment or program</span>
              <span className="medicine-budget-select-wrap">
                <select value={selectedCareId} onChange={(event) => setSelectedCareId(event.target.value)} aria-describedby="medicine-budget-care-note">
                  {careOptions.map((option) => <option value={option.id} key={option.id}>{option.name} · {formatRupees(option.priceRupees)}</option>)}
                </select>
                <ChevronDown aria-hidden="true" />
              </span>
            </label>
            <small id="medicine-budget-care-note">{selectedCare.detail}</small>
            <div className="medicine-budget-selected-price"><strong>{formatRupees(selectedCare.priceRupees)}</strong><small>ObeNext care cost</small></div>
          </div>
          <span className="medicine-budget-operator" aria-hidden="true">+</span>
          <div className="medicine-budget-term is-medicine">
            <span>Estimated medicine cost</span>
            <label className="medicine-budget-select-label">
              <span>Choose a medicine reference</span>
              <span className="medicine-budget-select-wrap">
                <select value={selectedMedicineId} onChange={(event) => setSelectedMedicineId(event.target.value)} aria-describedby="medicine-budget-selection-note">
                  {medicinePriceRows.map((medicine) => <option value={medicine.id} key={medicine.id}>{medicine.medicine}{medicine.note ? ` (${medicine.note})` : ""} · {medicine.fourWeekCost} / 4 weeks</option>)}
                </select>
                <ChevronDown aria-hidden="true" />
              </span>
            </label>
            <small id="medicine-budget-selection-note">{selectedMedicine.ingredient} · {selectedMedicine.manufacturer}</small>
            <div className="medicine-budget-selected-price"><strong>{formatRupees(estimatedMedicineCost)}</strong><small>{selectedCare.medicinePeriods === 1 ? "4-week planning reference" : `${selectedMedicine.fourWeekCost} × ${selectedCare.medicinePeriods} periods`}</small></div>
          </div>
          <span className="medicine-budget-operator" aria-hidden="true">=</span>
          <div className="medicine-budget-term is-total" aria-live="polite">
            <span>Estimated combined cost</span>
            <small>{selectedCare.name} + {medicinePeriodLabel.toLowerCase()}</small>
            <strong>{formatRupees(estimatedTotal)}</strong>
          </div>
        </div>
        <p className="medicine-budget-footnote">Illustrative planning calculator only. Medicine is not included in ObeNext care fees and is paid separately. Selecting a reference does not request, recommend or reserve a medicine. Product choice and current price require confirmation by your doctor and an independent licensed pharmacy.</p>
      </div>
    </div>
  </section>;
}

function formatRupees(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

