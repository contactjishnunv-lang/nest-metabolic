export type CarePlanId = "start" | "progress";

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
  price: 999,
  creditWindowDays: 14,
  name: "Initial Metabolic Assessment",
} as const;

export type ConsultationCredit = {
  amount: number;
  consultationCompleted: boolean;
  status: "eligible" | "expired" | "redeemed" | "cancelled";
};

export const simulatedEligibleCredit: ConsultationCredit = {
  amount: initialConsultation.price,
  consultationCompleted: true,
  status: "eligible",
};

export const carePlans: CarePlan[] = [
  {
    id: "start",
    name: "Nest Start",
    duration: "1 month",
    price: 3999,
    monthlyEquivalent: 3999,
    summary: "A focused first month for understanding your health and beginning a coordinated care plan.",
    totalDoctorConsultations: 1,
    remainingDoctorConsultationsAfterInitial: 0,
    inclusions: [
      "1 doctor consultation",
      "1 dietitian consultation and personalised nutrition plan",
      "2 online fitness consultations and a general exercise plan",
      "4 clinical pharmacist follow-ups",
      "Optional digital check-ins and care coordination",
      "One-time Nest welcome kit",
    ],
  },
  {
    id: "progress",
    name: "Nest Progress",
    duration: "3 months",
    price: 10999,
    monthlyEquivalent: 3666.33,
    summary: "Three months of structured, multidisciplinary support with plans reviewed as your needs evolve.",
    totalDoctorConsultations: 3,
    remainingDoctorConsultationsAfterInitial: 2,
    inclusions: [
      "3 doctor consultations",
      "3 dietitian consultations and updated nutrition plans",
      "6 online fitness consultations and an updated exercise plan",
      "12 clinical pharmacist follow-ups",
      "Optional digital check-ins and care coordination",
      "One-time Nest welcome kit",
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

export function getEligibleBalance(plan: CarePlan) {
  return getMembershipQuote(plan, simulatedEligibleCredit).balanceDue;
}

export function getMembershipQuote(plan: CarePlan, credit: ConsultationCredit) {
  const canApply = credit.consultationCompleted && credit.status === "eligible";
  const creditApplied = canApply ? Math.min(plan.price, Math.max(0, credit.amount)) : 0;
  return {
    totalProgramPrice: plan.price,
    creditApplied,
    balanceDue: Math.max(0, plan.price - creditApplied),
    initialConsultationCounted: canApply,
    remainingDoctorConsultations: canApply
      ? plan.remainingDoctorConsultationsAfterInitial
      : plan.totalDoctorConsultations,
  } as const;
}
