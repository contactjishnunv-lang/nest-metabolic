export type PriceVerificationStatus = "unverified_historical" | "verification_pending" | "verified_quote" | "expired";
export type QuoteStatus = "not_requested" | "pharmacy_review" | "issued" | "accepted" | "expired" | "cancelled";
export type VisibilityLevel = "restricted_internal" | "prescription_verified" | "public_education";

export type MedicineReferenceRecord = {
  id: string;
  brand_name: string;
  generic_name: string;
  manufacturer: string;
  drug_class: string;
  active_ingredient: string;
  dosage_form: string;
  strength: number | null;
  strength_unit: string | null;
  prescribed_dose: string | null;
  indication: string | null;
  approved_indication: string | null;
  indication_verification_status: "unverified" | "verified";
  product_sku: string | null;
  package_description: string;
  pack_size: number | null;
  doses_per_pack: number | null;
  treatment_days_covered: number | null;
  doses_per_week: number | null;
  prescription_requirement: "prescription_required";
  official_mrp_paise: number | null;
  pharmacy_selling_price_paise: number | null;
  pharmacy_identifier: string | null;
  pharmacy_license_verification_status: "not_checked" | "pending" | "verified";
  reference_price_paise: number | null;
  price_source: string;
  price_source_url: string;
  source_publication_date: string;
  last_verified_at: string | null;
  price_verification_status: PriceVerificationStatus;
  currency: "INR";
  cold_chain_requirement: "unknown" | "required" | "not_required";
  availability_status: "unknown" | "unavailable" | "verified_available";
  quote_expiration: string | null;
  quote_status: QuoteStatus;
  consent_status: "not_applicable" | "not_requested" | "granted" | "withdrawn";
  visibility_level: VisibilityLevel;
};

export type FourWeekCostInput =
  | { method: "verified_weekly_dose"; weekly_dose_cost_paise: number }
  | { method: "verified_four_dose_pack"; pack_price_paise: number }
  | { method: "verified_daily_oral"; daily_cost_paise: number }
  | { method: "multi_dose_presentation"; verified_four_week_cost_paise: number | null };

export function assertMoney(value: number) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error("Money must be a non-negative integer number of paise.");
  return value;
}

export function rupeesToPaise(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return assertMoney(Math.round(value * 100));
}

export function formatPaise(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: value % 100 === 0 ? 0 : 2,
  }).format(assertMoney(value) / 100);
}

export function calculateFourWeekCost(input: FourWeekCostInput) {
  if (input.method === "verified_weekly_dose") return assertMoney(input.weekly_dose_cost_paise) * 4;
  if (input.method === "verified_four_dose_pack") return assertMoney(input.pack_price_paise);
  if (input.method === "verified_daily_oral") return assertMoney(input.daily_cost_paise) * 28;
  return input.verified_four_week_cost_paise === null ? null : assertMoney(input.verified_four_week_cost_paise);
}

export function calculateWeeklyEquivalent(fourWeekCostPaise: number) {
  return assertMoney(fourWeekCostPaise) / 4;
}

export function calculateVerifiedDiscount(input: {
  exactSkuMatch: boolean;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  priceStatus: PriceVerificationStatus;
}) {
  if (!input.exactSkuMatch || input.priceStatus !== "verified_quote" || input.mrpPaise === null || input.sellingPricePaise === null || input.mrpPaise <= 0 || input.sellingPricePaise > input.mrpPaise) return null;
  const amountPaise = assertMoney(input.mrpPaise) - assertMoney(input.sellingPricePaise);
  return { amountPaise, percentage: (amountPaise / input.mrpPaise) * 100 };
}

export type CareBudgetInput = {
  programPricePaise: number;
  programPeriods: 1 | 3;
  qualifyingAssessmentPaid: boolean;
  assessmentCreditPaise: number;
  hypotheticalMedicinePerFourWeeksPaise: number;
  laboratoryEstimatePaise: number;
  deliveryEstimatePaise: number;
};

export function calculateCareBudget(input: CareBudgetInput) {
  const programPricePaise = assertMoney(input.programPricePaise);
  const creditAppliedPaise = input.qualifyingAssessmentPaid
    ? Math.min(programPricePaise, assertMoney(input.assessmentCreditPaise))
    : 0;
  const medicineEstimatePaise = assertMoney(input.hypotheticalMedicinePerFourWeeksPaise) * input.programPeriods;
  const laboratoryEstimatePaise = assertMoney(input.laboratoryEstimatePaise);
  const deliveryEstimatePaise = assertMoney(input.deliveryEstimatePaise);
  const externalEstimatePaise = medicineEstimatePaise + laboratoryEstimatePaise + deliveryEstimatePaise;
  return {
    programPricePaise,
    amountAlreadyPaidPaise: creditAppliedPaise,
    remainingMembershipBalancePaise: programPricePaise - creditAppliedPaise,
    medicineEstimatePaise,
    laboratoryEstimatePaise,
    deliveryEstimatePaise,
    externalEstimatePaise,
    illustrativeCombinedCostPaise: programPricePaise + externalEstimatePaise,
    illustrativeRemainingAmountPaise: programPricePaise - creditAppliedPaise + externalEstimatePaise,
  } as const;
}

export type VerifiedPharmacyQuote = {
  quoteId: string;
  exactProductName: string;
  genericName: string;
  manufacturer: string;
  prescribedStrength: string;
  formulation: string;
  deviceType: string;
  packSize: string;
  verifiedMrpPaise: number;
  verifiedSellingPricePaise: number;
  fourWeekEquivalentPaise: number | null;
  licensedPharmacyIdentity: string;
  pharmacyLicenseVerified: boolean;
  priceSource: string;
  verifiedAt: string;
  expiresAt: string;
  deliveryChargePaise: number;
  totalPayablePaise: number;
  status: "issued" | "expired" | "cancelled";
};
