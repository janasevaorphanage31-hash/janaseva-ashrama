import test from "node:test";
import assert from "node:assert/strict";
import { calculateTaxBenefit, FORM_10AC, SITE, MCA_CSR_REGISTRATION, JJ_ACT_REGISTRATION } from "../src/lib/site.ts";

test("SXO 80G Tax Savings Calculator & Statutory Constants", async (t) => {
  await t.test("calculates 50% Section 80G eligible deduction and net cost accurately", () => {
    const res = calculateTaxBenefit(2500, 30);
    assert.strictEqual(res.donationAmount, 2500);
    assert.strictEqual(res.eligibleDeduction, 1250);
    assert.strictEqual(res.estimatedTaxSavings, 375);
    assert.strictEqual(res.effectiveCost, 2125);
  });

  await t.test("handles negative or zero amounts safely without underflow", () => {
    const res = calculateTaxBenefit(-500, 30);
    assert.strictEqual(res.donationAmount, 0);
    assert.strictEqual(res.eligibleDeduction, 0);
    assert.strictEqual(res.estimatedTaxSavings, 0);
    assert.strictEqual(res.effectiveCost, 0);
  });

  await t.test("supports corporate tax slab calculations", () => {
    const res = calculateTaxBenefit(50000, 25.17);
    assert.strictEqual(res.eligibleDeduction, 25000);
    assert.strictEqual(res.estimatedTaxSavings, 6293);
    assert.strictEqual(res.effectiveCost, 43707);
  });

  await t.test("preserves consistent statutory registration constants across SXO modules", () => {
    assert.strictEqual(SITE.jjActNumber, "KA18CH0242");
    assert.strictEqual(JJ_ACT_REGISTRATION.registrationNumber, "KA18CH0242");
    assert.strictEqual(MCA_CSR_REGISTRATION.csrRegistrationNumber, "CSR00078800");
    assert.strictEqual(FORM_10AC.pan, "AABTJ7431M");
    assert.strictEqual(SITE.csrNumber, "CSR00078800");
  });
});
