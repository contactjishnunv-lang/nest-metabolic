import type { MedicineReferenceRecord } from "@/lib/medicine-costs";

export type HistoricalMedicineResearchRecord = MedicineReferenceRecord & {
  historical_weekly_reference_paise: number | null;
  historical_four_week_reference_paise: number;
  research_notes: string[];
};

const sourceUrl = "https://dermavue.com/medical-weight-loss/generic-glp1-india/";

function historicalRecord(input: {
  id: string;
  brand: string;
  manufacturer: string;
  molecule: "Semaglutide" | "Tirzepatide";
  presentation: string;
  weeklyPaise: number | null;
  fourWeekPaise: number;
  notes: string[];
}): HistoricalMedicineResearchRecord {
  return {
    id: input.id,
    brand_name: input.brand,
    generic_name: input.molecule,
    manufacturer: input.manufacturer,
    drug_class: "GLP-1 related prescription medicine",
    active_ingredient: input.molecule,
    dosage_form: input.presentation,
    strength: null,
    strength_unit: null,
    prescribed_dose: null,
    indication: null,
    approved_indication: null,
    indication_verification_status: "unverified",
    product_sku: null,
    package_description: input.presentation,
    pack_size: null,
    doses_per_pack: null,
    treatment_days_covered: null,
    doses_per_week: null,
    prescription_requirement: "prescription_required",
    official_mrp_paise: null,
    pharmacy_selling_price_paise: null,
    pharmacy_identifier: null,
    pharmacy_license_verification_status: "not_checked",
    reference_price_paise: input.fourWeekPaise,
    price_source: "Third-party historical research lead: DermaVue generic GLP-1 India guide",
    price_source_url: sourceUrl,
    source_publication_date: "2026-04/2026-05",
    last_verified_at: null,
    price_verification_status: "unverified_historical",
    currency: "INR",
    cold_chain_requirement: "unknown",
    availability_status: "unknown",
    quote_expiration: null,
    quote_status: "not_requested",
    consent_status: "not_applicable",
    visibility_level: "restricted_internal",
    historical_weekly_reference_paise: input.weeklyPaise,
    historical_four_week_reference_paise: input.fourWeekPaise,
    research_notes: input.notes,
  };
}

// Restricted research seed only. Do not import this file into a client component,
// public route, API response or static asset until legal review and SKU verification.
export const restrictedHistoricalMedicineResearch: HistoricalMedicineResearchRecord[] = [
  historicalRecord({ id: "research-semanat", brand: "Semanat", manufacturer: "Natco Pharma", molecule: "Semaglutide", presentation: "Multi-dose vial", weeklyPaise: 32500, fourWeekPaise: 129000, notes: ["Published weekly and four-week values use different rounding.", "Pack use, strength and licensed indication require verification."] }),
  historicalRecord({ id: "research-glipiq", brand: "GLIPIQ", manufacturer: "Glenmark Pharma", molecule: "Semaglutide", presentation: "Vial", weeklyPaise: 32500, fourWeekPaise: 130000, notes: ["Exact pack and strength require verification."] }),
  historicalRecord({ id: "research-semasize", brand: "Semasize", manufacturer: "Alkem Labs", molecule: "Semaglutide", presentation: "Pre-filled pen", weeklyPaise: 45000, fourWeekPaise: 180000, notes: ["Pack dosing and licensed indication require verification."] }),
  historicalRecord({ id: "research-obeda", brand: "Obeda", manufacturer: "Dr. Reddy's", molecule: "Semaglutide", presentation: "Pre-filled pen", weeklyPaise: 105000, fourWeekPaise: 420000, notes: ["Current approval and indication must be independently checked."] }),
  historicalRecord({ id: "research-ozempic", brand: "Ozempic", manufacturer: "Novo Nordisk", molecule: "Semaglutide", presentation: "Pre-filled pen", weeklyPaise: 141500, fourWeekPaise: 566000, notes: ["Indicated use, prescribed strength and exact SKU require verification."] }),
  historicalRecord({ id: "research-wegovy", brand: "Wegovy", manufacturer: "Novo Nordisk", molecule: "Semaglutide", presentation: "Pre-filled pen", weeklyPaise: 300000, fourWeekPaise: 1200000, notes: ["The historical four-week value refers to a published 1.7 mg example, not a universal starting price."] }),
  historicalRecord({ id: "research-mounjaro", brand: "Mounjaro", manufacturer: "Eli Lilly", molecule: "Tirzepatide", presentation: "Vial or pen, exact pack unspecified", weeklyPaise: 328100, fourWeekPaise: 1312500, notes: ["The weekly value is rounded from the historical four-week example.", "Strength, device and exact pack require verification."] }),
];
