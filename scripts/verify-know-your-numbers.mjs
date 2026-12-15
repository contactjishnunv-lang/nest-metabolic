// Acceptance tests for Know Your Numbers (requirements §10).
// Run: node --experimental-strip-types scripts/verify-know-your-numbers.mjs
import assert from "node:assert/strict";
import { calculateKyn, round } from "../lib/know-your-numbers/calculate.ts";
import { KYN_CONFIG as C } from "../lib/know-your-numbers/thresholds.ts";

const adult = (extra = {}) => ({ age: 35, sex: "male", heightCm: 200, weightKg: 80, ...extra });
const ready = (input) => {
  const result = calculateKyn(input, C);
  assert.equal(result.state, "ready", `expected ready for ${JSON.stringify(input)}`);
  return result;
};
// Height 200 cm => BMI = weight / 4, so weight = bmi * 4 gives an exact BMI.
const bmiCase = (bmi) => ready(adult({ weightKg: bmi * 4 })).bmi;

// --- BMI boundaries: [bmi, regular, asianIndian]
const bmiCases = [
  [18.4, "underweight", "underweight"],
  [18.5, "normal", "normal"],
  [22.9, "normal", "normal"],
  [23.0, "normal", "overweight"],
  [24.9, "normal", "overweight"],
  [25.0, "overweight", "obese"],
  [29.9, "overweight", "obese"],
  [30.0, "obese", "obese"],
  [34.9, "obese", "obese"],
  [35.0, "extremely-obese", "obese"],
];
for (const [bmi, reg, asian] of bmiCases) {
  const card = bmiCase(bmi);
  assert.equal(card.value, bmi, `BMI value ${bmi}`);
  assert.equal(card.regular.band.id, reg, `regular class at ${bmi}`);
  assert.equal(card.asianIndian.band.id, asian, `Asian Indian class at ${bmi}`);
  assert.equal(card.differs, reg !== asian, `differs flag at ${bmi}`);
}
// Classification uses the displayed (rounded) value: 24.96 shows as 25.0 and is classed as 25.0.
assert.equal(bmiCase(24.96).value, 25);
assert.equal(bmiCase(24.96).asianIndian.band.id, "obese");
// Both scales share one axis, so the pointer aligns.
assert.equal(bmiCase(27).regular.markerPercent, bmiCase(27).asianIndian.markerPercent);

// --- Waist: ≥ cut-off is abdominal obesity
assert.equal(ready(adult({ waistCm: 90 })).waist.atOrAbove, true);
assert.equal(ready(adult({ waistCm: 89.9 })).waist.atOrAbove, false);
assert.equal(ready(adult({ sex: "female", waistCm: 80 })).waist.atOrAbove, true);
assert.equal(ready(adult({ sex: "female", waistCm: 79.9 })).waist.atOrAbove, false);
assert.equal(ready(adult({ waistCm: 90 })).waist.gauge.band.id, "atOrAbove");

// --- Neck
assert.equal(ready(adult({ neckCm: 37 })).neck.atOrAbove, true);
assert.equal(ready(adult({ neckCm: 36.9 })).neck.atOrAbove, false);
assert.equal(ready(adult({ sex: "female", neckCm: 35 })).neck.atOrAbove, true);
assert.equal(ready(adult({ sex: "female", neckCm: 34.9 })).neck.atOrAbove, false);

// --- WHR (unitless, 2 decimals)
let r = ready(adult({ waistCm: 90, hipCm: 100 }));
assert.equal(r.whr.value, 0.9);
assert.equal(r.whr.atOrAbove, true);
r = ready(adult({ sex: "female", waistCm: 80, hipCm: 100 }));
assert.equal(r.whr.value, 0.8);
assert.equal(r.whr.atOrAbove, true);
assert.equal(ready(adult({ sex: "female", waistCm: 79, hipCm: 100 })).whr.atOrAbove, false);
assert.equal(ready(adult({ waistCm: 90 })).whr, null, "WHR needs hip");

// --- WHtR (height 200)
assert.equal(ready(adult({ waistCm: 76 })).whtr.gauge.band.id, "low");          // 0.38
assert.equal(ready(adult({ waistCm: 79 })).whtr.gauge.band.id, "healthy");      // 0.395 displays as 0.40 and is classed as 0.40
assert.equal(ready(adult({ waistCm: 100 })).whtr.value, 0.5);
assert.equal(ready(adult({ waistCm: 100 })).whtr.gauge.band.id, "increased");
assert.equal(ready(adult({ waistCm: 98 })).whtr.gauge.band.id, "healthy");       // 0.49
assert.equal(ready(adult({ waistCm: 120 })).whtr.value, 0.6);
assert.equal(ready(adult({ waistCm: 120 })).whtr.gauge.band.id, "high");
assert.equal(ready(adult({ waistCm: 118 })).whtr.gauge.band.id, "increased");    // 0.59

// --- Central risk summary flag
assert.equal(ready(adult({ weightKg: 84, waistCm: 92 })).centralRisk, true);     // BMI 21 normal, waist high
assert.equal(ready(adult({ weightKg: 84, waistCm: 85 })).centralRisk, false);

// --- Optional measurements absent => no cards, no errors
r = ready(adult());
assert.equal(r.waist, null); assert.equal(r.whr, null); assert.equal(r.whtr, null); assert.equal(r.neck, null); assert.equal(r.goal, null);

// --- Required fields
assert.deepEqual(calculateKyn({}, C).missing, ["age", "sex", "heightCm", "weightKg"]);
assert.equal(calculateKyn({ age: 30, heightCm: 170, weightKg: 70 }, C).state, "incomplete");

// --- Age
assert.equal(calculateKyn(adult({ age: 4 }), C).state, "underMinimumAge");
const child = calculateKyn(adult({ age: 12, waistCm: 95 }), C);
assert.equal(child.state, "child");
assert.equal(child.bmi, 20);
assert.equal(calculateKyn(adult({ age: 17 }), C).state, "child");
assert.equal(calculateKyn(adult({ age: 18 }), C).state, "ready");

// --- Pregnancy suppresses interpretation but keeps values
r = ready(adult({ sex: "female", pregnant: true, waistCm: 95 }));
assert.equal(r.suppressed, true);
assert.equal(r.bmi.asianIndian.band, null);
assert.equal(r.waist.gauge.band, null);
assert.equal(r.headline, null);
assert.equal(r.centralRisk, false);
assert.equal(ready(adult({ sex: "male", pregnant: true })).suppressed, false, "pregnancy only applies to female");

// --- Weight goal (height 200 cm, current 100 kg = BMI 25)
let g = ready(adult({ weightKg: 100, goalKg: 90 })).goal;
assert.equal(g.direction, "loss");
assert.equal(g.differenceKg, 10);
assert.equal(g.percentChange, 10);
assert.equal(g.largeChange, false);
assert.equal(g.goalBmi, 22.5);
assert.equal(g.goalAsianIndian.id, "normal");
assert.deepEqual(g.healthyAsianIndianKg, { min: 74, max: 91.6 });
assert.deepEqual(g.healthyRegularKg, { min: 74, max: 99.6 });
g = ready(adult({ weightKg: 100, goalKg: 85 })).goal;
assert.equal(g.largeChange, true);
assert.equal(g.firstMilestoneKg, 95);
g = ready(adult({ weightKg: 70, goalKg: 80 })).goal;
assert.equal(g.direction, "gain");
assert.equal(g.firstMilestoneKg, 73.5);
g = ready(adult({ weightKg: 80, goalKg: 80 })).goal;
assert.equal(g.direction, "none");
assert.equal(g.differenceKg, 0);
g = ready(adult({ weightKg: 80, goalKg: 72 })).goal;                              // BMI 18.0
assert.equal(g.goalUnderweight, true);

// --- Soft validation warnings never block results
r = calculateKyn(adult({ heightCm: 260, waistCm: 100, hipCm: 95 }), C);
assert.equal(r.state, "ready");
assert.ok(r.warnings.some((w) => w.field === "heightCm" && w.kind === "range"));
assert.ok(r.warnings.some((w) => w.kind === "hipSmallerThanWaist"));
assert.ok(calculateKyn(adult({ age: 130 }), C).warnings.some((w) => w.field === "age"));

// --- Rounding helper
assert.equal(round(1.005, 2), 1.01);
assert.equal(round(22.95, 1), 23);

// --- BMR (Mifflin–St Jeor) and TDEE
let e = ready({ age: 30, sex: "male", heightCm: 180, weightKg: 80 }).energy;
assert.equal(e.state, "ok");
assert.equal(e.bmr, 1780);                       // 800 + 1125 - 150 + 5
assert.equal(e.tdee, null, "TDEE waits for an activity level");
e = ready({ age: 30, sex: "female", heightCm: 165, weightKg: 60 }).energy;
assert.equal(e.bmr, 1320);                       // 600 + 1031.25 - 150 - 161 = 1320.25
e = ready({ age: 30, sex: "male", heightCm: 180, weightKg: 80, activity: "moderate" }).energy;
assert.equal(e.tdee.value, 2759);                // 1780 * 1.55
assert.equal(e.tdee.activity.factor, 1.55);
assert.equal(e.tdee.activityKcal, 2759 - 1780);
const factors = { sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725, extra: 1.9 };
for (const [id, f] of Object.entries(factors)) {
  const t = ready({ age: 40, sex: "female", heightCm: 160, weightKg: 70, activity: id }).energy.tdee;
  assert.equal(t.value, Math.round((700 + 1000 - 200 - 161) * f), `TDEE for ${id}`);
}
// TDEE uses unrounded BMR: female 165 cm 60 kg 30 y, sedentary = round(1320.25 * 1.2) = 1584
assert.equal(ready({ age: 30, sex: "female", heightCm: 165, weightKg: 60, activity: "sedentary" }).energy.tdee.value, 1584);
// Out-of-range inputs: no BMR/TDEE shown
assert.equal(ready({ age: 30, sex: "male", heightCm: 260, weightKg: 80 }).energy.state, "invalid");
assert.equal(ready({ age: 30, sex: "male", heightCm: 180, weightKg: 310 }).energy.state, "invalid");
assert.equal(ready({ age: 30, sex: "male", heightCm: 180, weightKg: 19 }).energy.state, "invalid");
// Under 18: results are in the "child" state, which shows no BMR
assert.equal(calculateKyn({ age: 17, sex: "male", heightCm: 170, weightKg: 60 }, C).state, "child");
// BMI label
assert.equal(C.bmi.regular.label, "Standard (WHO)");

console.log("Know Your Numbers acceptance tests passed.");
