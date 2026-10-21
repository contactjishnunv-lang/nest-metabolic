"use client";

import { useMemo, useState } from "react";
import { Calculator, Check, FlaskConical, LockKeyhole, PackageCheck, Pill, ReceiptIndianRupee, ShieldCheck, Truck } from "lucide-react";
import { carePlans, initialConsultation, type CarePlanId } from "@/lib/care-plans";
import { calculateCareBudget, formatPaise, rupeesToPaise } from "@/lib/medicine-costs";

type CostMode = "none" | "hypothetical" | "verified";

function safeNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(parsed, 1000000)) : 0;
}

export function TotalCareBudgetCalculator() {
  const [planId, setPlanId] = useState<CarePlanId>("start");
  const [assessmentPaid, setAssessmentPaid] = useState(true);
  const [medicineMode, setMedicineMode] = useState<CostMode>("none");
  const [medicineBudget, setMedicineBudget] = useState("");
  const [laboratoryMode, setLaboratoryMode] = useState<CostMode>("none");
  const [laboratoryBudget, setLaboratoryBudget] = useState("");
  const [deliveryMode, setDeliveryMode] = useState<CostMode>("none");
  const [deliveryBudget, setDeliveryBudget] = useState("");
  const plan = carePlans.find((item) => item.id === planId)!;
  const periods = plan.id === "progress" ? 3 : 1;

  const budget = useMemo(() => calculateCareBudget({
    programPricePaise: rupeesToPaise(plan.price),
    programPeriods: periods,
    qualifyingAssessmentPaid: assessmentPaid,
    assessmentCreditPaise: rupeesToPaise(initialConsultation.price),
    hypotheticalMedicinePerFourWeeksPaise: medicineMode === "hypothetical" ? rupeesToPaise(safeNumber(medicineBudget)) : 0,
    laboratoryEstimatePaise: laboratoryMode === "hypothetical" ? rupeesToPaise(safeNumber(laboratoryBudget)) : 0,
    deliveryEstimatePaise: deliveryMode === "hypothetical" ? rupeesToPaise(safeNumber(deliveryBudget)) : 0,
  }), [assessmentPaid, deliveryBudget, deliveryMode, laboratoryBudget, laboratoryMode, medicineBudget, medicineMode, periods, plan.price]);

  return <div className="care-budget-calculator">
    <div className="budget-calculator-form">
      <header><p className="eyebrow">Illustrative budgeting tool</p><h2>Plan your total metabolic care budget.</h2><p>Build a neutral estimate using optional expenses. This does not recommend a medicine, test or treatment plan.</p></header>

      <fieldset className="budget-program-options">
        <legend>Choose a care program</legend>
        {carePlans.map((item) => <label className={planId === item.id ? "is-selected" : ""} key={item.id}>
          <input type="radio" name="budget-program" value={item.id} checked={planId === item.id} onChange={() => setPlanId(item.id)}/>
          <span><small>{item.duration}</small><b>{item.name}</b></span><strong>₹{item.price.toLocaleString("en-IN")}</strong>
        </label>)}
      </fieldset>

      <label className="budget-credit-toggle"><input type="checkbox" checked={assessmentPaid} onChange={(event) => setAssessmentPaid(event.target.checked)}/><span><b>I have paid the qualifying ₹999 assessment</b><small>Applies the proposed credit once. It does not reduce the total program price.</small></span><Check/></label>

      <div className="budget-expense-list">
        <ExpenseControl icon={Pill} title="Medicine expense" description={periods === 3 ? "Enter a hypothetical cost per 4 weeks. The tool holds it constant for three periods only as a budgeting assumption." : "Enter a hypothetical cost for 4 weeks."} mode={medicineMode} setMode={setMedicineMode} value={medicineBudget} setValue={setMedicineBudget}/>
        <ExpenseControl icon={FlaskConical} title="Laboratory expense" description="Enter an optional estimate for clinician-directed testing. Laboratory billing remains independent." mode={laboratoryMode} setMode={setLaboratoryMode} value={laboratoryBudget} setValue={setLaboratoryBudget}/>
        <ExpenseControl icon={Truck} title="Delivery expense" description="Enter an optional delivery budget for the selected care period. The pharmacy confirms any real charge." mode={deliveryMode} setMode={setDeliveryMode} value={deliveryBudget} setValue={setDeliveryBudget}/>
      </div>
    </div>

    <aside className="budget-breakdown" aria-live="polite">
      <div className="budget-breakdown-heading"><span><Calculator/></span><div><small>Transparent estimate</small><h3>{plan.name}</h3></div></div>
      <dl>
        <div><dt>Total program expense</dt><dd>{formatPaise(budget.programPricePaise)}</dd></div>
        {assessmentPaid && <div className="is-credit"><dt>Amount already paid</dt><dd>−{formatPaise(budget.amountAlreadyPaidPaise)}</dd></div>}
        <div><dt>Remaining membership balance</dt><dd>{formatPaise(budget.remainingMembershipBalancePaise)}</dd></div>
        <div><dt>Medicine estimate</dt><dd>{formatPaise(budget.medicineEstimatePaise)}</dd></div>
        <div><dt>Laboratory estimate</dt><dd>{formatPaise(budget.laboratoryEstimatePaise)}</dd></div>
        <div><dt>Delivery estimate</dt><dd>{formatPaise(budget.deliveryEstimatePaise)}</dd></div>
      </dl>
      <div className="budget-total"><span>Illustrative combined cost</span><strong>{formatPaise(budget.illustrativeCombinedCostPaise)}</strong><small>Full program price plus optional external estimates</small></div>
      <div className="budget-remaining"><span>Illustrative amount not yet paid</span><b>{formatPaise(budget.illustrativeRemainingAmountPaise)}</b></div>
      <p><ShieldCheck/>Medicine, laboratory and delivery estimates are not Nest charges or provider quotes. Taxes and actual provider prices may differ.</p>
    </aside>
  </div>;
}

function ExpenseControl({ icon: Icon, title, description, mode, setMode, value, setValue }: {
  icon: typeof Pill;
  title: string;
  description: string;
  mode: CostMode;
  setMode: (mode: CostMode) => void;
  value: string;
  setValue: (value: string) => void;
}) {
  return <section className="budget-expense-control">
    <div className="budget-expense-heading"><span><Icon/></span><div><h3>{title}</h3><p>{description}</p></div></div>
    <div className="budget-mode-options" role="radiogroup" aria-label={`${title} mode`}>
      <label className={mode === "none" ? "is-selected" : ""}><input type="radio" name={`${title}-mode`} checked={mode === "none"} onChange={() => setMode("none")}/>No cost scenario</label>
      <label className={mode === "hypothetical" ? "is-selected" : ""}><input type="radio" name={`${title}-mode`} checked={mode === "hypothetical"} onChange={() => setMode("hypothetical")}/>Enter a hypothetical budget</label>
      <label className="is-disabled"><input type="radio" name={`${title}-mode`} disabled/><LockKeyhole/>Apply verified quote</label>
    </div>
    {mode === "hypothetical" && <label className="budget-amount-field"><span>Budget amount in rupees</span><span><ReceiptIndianRupee/><input type="number" min="0" max="1000000" step="1" inputMode="numeric" value={value} onChange={(event) => setValue(event.target.value)} placeholder="0"/></span><small>Illustrative amount only. No payment or provider request is created.</small></label>}
    {mode === "verified" && <div className="budget-quote-unavailable"><PackageCheck/><span><b>No verified quote connected</b><small>Requires prescription or laboratory verification and an authorized provider response.</small></span></div>}
  </section>;
}
