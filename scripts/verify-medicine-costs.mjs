import assert from "node:assert/strict";
import {
  calculateCareBudget,
  calculateFourWeekCost,
  calculateVerifiedDiscount,
  calculateWeeklyEquivalent,
} from "../lib/medicine-costs.ts";

assert.equal(calculateFourWeekCost({ method: "verified_weekly_dose", weekly_dose_cost_paise: 32500 }), 130000);
assert.equal(calculateFourWeekCost({ method: "verified_four_dose_pack", pack_price_paise: 129000 }), 129000);
assert.equal(calculateWeeklyEquivalent(129000), 32250);
assert.equal(calculateFourWeekCost({ method: "verified_weekly_dose", weekly_dose_cost_paise: 45000 }), 180000);
assert.equal(calculateFourWeekCost({ method: "verified_weekly_dose", weekly_dose_cost_paise: 141500 }), 566000);
assert.equal(calculateFourWeekCost({ method: "verified_weekly_dose", weekly_dose_cost_paise: 300000 }), 1200000);
assert.equal(calculateWeeklyEquivalent(1312500), 328125);
assert.equal(calculateFourWeekCost({ method: "verified_daily_oral", daily_cost_paise: 10000 }), 280000);
assert.equal(calculateFourWeekCost({ method: "multi_dose_presentation", verified_four_week_cost_paise: null }), null);
assert.equal(calculateVerifiedDiscount({ exactSkuMatch: false, mrpPaise: 100000, sellingPricePaise: 80000, priceStatus: "verified_quote" }), null);
assert.equal(calculateVerifiedDiscount({ exactSkuMatch: true, mrpPaise: 100000, sellingPricePaise: 80000, priceStatus: "unverified_historical" }), null);

const budget = calculateCareBudget({
  programPricePaise: 399900,
  programPeriods: 1,
  qualifyingAssessmentPaid: true,
  assessmentCreditPaise: 99900,
  hypotheticalMedicinePerFourWeeksPaise: 200000,
  laboratoryEstimatePaise: 100000,
  deliveryEstimatePaise: 20000,
});
assert.equal(budget.remainingMembershipBalancePaise, 300000);
assert.equal(budget.illustrativeCombinedCostPaise, 719900);
assert.equal(budget.illustrativeRemainingAmountPaise, 620000);

const progressBudget = calculateCareBudget({
  programPricePaise: 1099900,
  programPeriods: 3,
  qualifyingAssessmentPaid: true,
  assessmentCreditPaise: 99900,
  hypotheticalMedicinePerFourWeeksPaise: 100000,
  laboratoryEstimatePaise: 0,
  deliveryEstimatePaise: 0,
});
assert.equal(progressBudget.medicineEstimatePaise, 300000);
assert.equal(progressBudget.remainingMembershipBalancePaise, 1000000);
assert.equal(progressBudget.illustrativeCombinedCostPaise, 1399900);

console.log("Medicine cost calculations verified.");
