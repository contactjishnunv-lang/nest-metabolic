export type CarePlanId = "start" | "progress";
export const CARE_PLAN_SUPPORT = "24/7 support";

export type CarePlan = {
  id: CarePlanId;
  name: string;
  duration: string;
  price: number;
  monthlyEquivalent: number;
  summary: string;
  inclusions: string[];
  totalDoctorConsultations: number;
  remainingDoctorConsultationsAfterInitial: number;
};

export const initialConsultation = {
  price: 499,
  name: "Initial Metabolic Assessment",
  legacyPolicyReview: {
    membershipCredit: "pending-founder-approval",
    limitedResultsReview: "pending-founder-and-clinical-approval",
  },
} as const;

export const carePlans: CarePlan[] = [
  {
    id: "start",
    name: "ObeNext Start",
    duration: "1 month",
    price: 3999,
    monthlyEquivalent: 3999,
    summary: "A focused first month for understanding your health and beginning a coordinated care plan.",
    totalDoctorConsultations: 1,
    remainingDoctorConsultationsAfterInitial: 0,
    inclusions: [
      "1 Doctor consultation",
      "1 Dietitian consultation and personalised nutrition plan",
      "2 Online fitness consultations and a personalised exercise plan",
      "4 Clinical pharmacist follow-ups",
      CARE_PLAN_SUPPORT,
      "Optional digital check-ins and care coordination",
      "One-time ObeNext welcome kit",
    ],
  },
  {
    id: "progress",
    name: "ObeNext Progress",
    duration: "3 months",
    price: 10999,
    monthlyEquivalent: 3666.33,
    summary: "Three months of structured, multidisciplinary support with plans reviewed as your needs evolve.",
    totalDoctorConsultations: 3,
    remainingDoctorConsultationsAfterInitial: 2,
    inclusions: [
      "3 Doctor consultations",
      "3 Dietitian consultations and updated nutrition plans",
      "6 Online fitness consultations and an updated exercise plan",
      "12 Clinical pharmacist follow-ups",
      CARE_PLAN_SUPPORT,
      "Optional digital check-ins and care coordination",
      "One-time ObeNext welcome kit",
    ],
  },
];

export const carePlanExclusions = [
  "Prescription medicines",
  "Diagnostic tests",
  "Medicine delivery or pharmacy charges",
  "Appointments or services not listed above",
] as const;

export function getCarePlan(id?: string) {
  return carePlans.find((plan) => plan.id === id);
}

