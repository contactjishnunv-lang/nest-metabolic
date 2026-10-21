import assert from "node:assert/strict";
import { calculateBmi, getBmiResult } from "../lib/bmi.ts";

const categoryForBmi = (bmi) => {
  const heightCm = 200;
  const result = getBmiResult("30", String(heightCm), String(bmi * 4));
  assert.equal(result.state, "ready");
  return result.category;
};

assert.equal(calculateBmi(80, 200), 20);
assert.equal(getBmiResult("", "170", "70").state, "empty");
assert.equal(getBmiResult("17", "170", "70").state, "minor");
assert.equal(getBmiResult("30", "79", "70").state, "invalid");
assert.equal(getBmiResult("30", "170", "401").state, "invalid");

assert.equal(categoryForBmi(18.49), "underweight");
assert.equal(categoryForBmi(18.5), "healthy");
assert.equal(categoryForBmi(24.99), "healthy");
assert.equal(categoryForBmi(25), "overweight");
assert.equal(categoryForBmi(29.99), "overweight");
assert.equal(categoryForBmi(30), "obesity");

const low = getBmiResult("30", "200", "40");
const high = getBmiResult("30", "100", "100");
assert.equal(low.state, "ready");
assert.equal(high.state, "ready");
assert.equal(low.markerPercent, 0);
assert.equal(high.markerPercent, 100);
assert.equal(low.isOutsideScale, true);
assert.equal(high.isOutsideScale, true);

console.log("BMI verification passed");
