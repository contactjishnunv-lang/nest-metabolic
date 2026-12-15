import type { IntakeRecord } from "@/lib/intake";

export const portalRoles = [
  "admin",
  "patient",
  "doctor",
  "clinical-pharmacist",
  "nutritionist",
  "fitness-trainer",
  "pharmacy",
] as const;

export type PortalRole = (typeof portalRoles)[number];

export type DemoUser = {
  id: string;
  role: PortalRole;
  name: string;
  email: string;
  title: string;
  organization?: string;
  patientId?: string;
};

export type DemoPatient = {
  id: string;
  name: string;
  age: number;
  city: string;
  membership: "ObeNext Start" | "ObeNext Progress" | "No active membership";
  membershipStatus: "active" | "completed" | "not-started";
  weightKg: number;
  heightCm: number;
  preferredLanguage: string;
  administrativeStatus: "active" | "awaiting-review" | "follow-up-due";
};

export type CareAssignment = {
  id: string;
  patientId: string;
  professionalId: string;
  role: Exclude<PortalRole, "admin" | "patient" | "pharmacy">;
  status: "active" | "completed" | "pending";
};

export type DemoAppointment = {
  id: string;
  patientId: string;
  professionalId: string;
  professionalRole: "doctor" | "clinical-pharmacist" | "nutritionist" | "fitness-trainer";
  service: string;
  startsAt: string;
  status: "scheduled" | "completed" | "cancelled" | "reschedule-requested" | "missed";
};

export type PharmacistReview = {
  id: string;
  patientId: string;
  pharmacistId?: string;
  status: "queued" | "scheduled" | "in-review" | "completed" | "escalated";
  questionnaireScreens: number;
  medicationCount: number;
  reportedConcerns: string[];
  patientQuestions: string[];
  patientSummary?: string;
  professionalNote?: string;
};

export type ConsentRecord = {
  id: string;
  patientId: string;
  service: "GLP-1 Expert Review" | "Doctor Consultation" | "Prescription Assistance";
  version: string;
  acceptedAt: string;
  status: "accepted" | "withdrawn";
};

export type QuestionnaireSubmission = {
  id: string;
  patientId: string;
  service: "GLP-1 Expert Review";
  submittedAt: string;
  medicationCount: number;
  concerns: string[];
  patientQuestions: string[];
};

export type CareReferral = {
  id: string;
  patientId: string;
  consultationId: string;
  createdBy: string;
  discipline: "nutritionist" | "fitness-trainer";
  assignedTo: string;
  reason: string;
  status: "sent" | "accepted" | "completed";
};

export type Consultation = {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId: string;
  status: "draft" | "awaiting-records" | "completed";
  presentingConcern: string;
  assessment?: string;
  plan?: string;
  followUp?: string;
  patientSummary?: string;
};

export type NutritionPlan = {
  id: string;
  patientId: string;
  nutritionistId: string;
  status: "referred" | "draft" | "published" | "revision-due";
  title: string;
  goals: string[];
  notes: string;
  followUp?: string;
};

export type FitnessPlan = {
  id: string;
  patientId: string;
  trainerId: string;
  status: "referred" | "draft" | "published" | "paused";
  title: string;
  activities: string[];
  restrictions: string[];
  followUp?: string;
};

export type PharmacyQuotation = {
  id: string;
  requestId: string;
  product: string;
  strength: string;
  quantity: string;
  stock: "available" | "limited" | "unavailable";
  productPrice: number;
  deliveryCharge: number;
  tax: number;
  status: "draft" | "issued" | "accepted" | "expired";
};

export type PrescriptionRequest = {
  id: string;
  patientId: string;
  pharmacyOrganization: string;
  prescriptionReference: string;
  verificationStatus: "queued" | "verified" | "clarification-required" | "cancelled";
  fulfillmentStatus: "not-started" | "awaiting-acceptance" | "payment-confirmed" | "dispensed" | "packed" | "dispatched" | "delivered" | "cancelled";
  coldChainRequired: boolean;
  quotationId?: string;
};

export type MembershipRecord = {
  id: string;
  patientId: string;
  plan: "ObeNext Start" | "ObeNext Progress";
  startsOn: string;
  endsOn: string;
  status: "active" | "completed" | "cancelled";
  allowances: { doctor: number; nutrition: number; fitness: number; pharmacist: number };
  used: { doctor: number; nutrition: number; fitness: number; pharmacist: number };
};

export type ServicePayment = {
  id: string;
  patientId: string;
  service: "GLP-1 Expert Review" | "Doctor Consultation" | "ObeNext Start" | "ObeNext Progress";
  amount: 99 | 499 | 3999 | 10999;
  status: "recorded" | "pending" | "refunded";
  owner: "Nest";
};

export type SafetyEscalation = {
  id: string;
  patientId: string;
  raisedBy: string;
  assignedDoctorId: string;
  severity: "routine" | "priority" | "urgent";
  concern: string;
  status: "open" | "acknowledged" | "resolved";
  response?: string;
};

export type AuditEvent = {
  id: string;
  at: string;
  actorId: string;
  role: PortalRole;
  action: string;
  entityType: string;
  entityId: string;
};

export type PortalState = {
  revision: number;
  users: DemoUser[];
  patients: DemoPatient[];
  assignments: CareAssignment[];
  appointments: DemoAppointment[];
  pharmacistReviews: PharmacistReview[];
  consents: ConsentRecord[];
  questionnaireSubmissions: QuestionnaireSubmission[];
  consultations: Consultation[];
  referrals: CareReferral[];
  nutritionPlans: NutritionPlan[];
  fitnessPlans: FitnessPlan[];
  prescriptionRequests: PrescriptionRequest[];
  quotations: PharmacyQuotation[];
  memberships: MembershipRecord[];
  payments: ServicePayment[];
  escalations: SafetyEscalation[];
  auditEvents: AuditEvent[];
};

export type PortalSession = {
  role: PortalRole;
  user: DemoUser;
  canSwitchDemoRoles: boolean;
};

export type PortalSnapshot = Omit<PortalState, "users"> & {
  currentUser: DemoUser;
  visibleUsers: DemoUser[];
  permissions: string[];
  canSwitchDemoRoles: boolean;
  intakeAssessments: IntakeRecord[];
};

export const roleLabels: Record<PortalRole, string> = {
  admin: "Administrator",
  patient: "Patient",
  doctor: "Doctor",
  "clinical-pharmacist": "Clinical pharmacist",
  nutritionist: "Nutritionist",
  "fitness-trainer": "Fitness trainer",
  pharmacy: "Partner pharmacy",
};

export const roleDescriptions: Record<PortalRole, string> = {
  admin: "Coordinate services, scheduling, access and operational quality without unrestricted clinical access.",
  patient: "Review appointments, care plans, progress, membership and pharmacy fulfilment.",
  doctor: "Manage assigned consultations, patient charts, clinical notes, referrals and escalations.",
  "clinical-pharmacist": "Complete medication reviews, counselling summaries and clinician escalations without prescribing.",
  nutritionist: "Assess assigned nutrition needs and publish structured, clinician-aligned plans.",
  "fitness-trainer": "Create appropriate activity plans and escalate symptoms or safety concerns.",
  pharmacy: "Independently verify prescriptions, issue quotations and record fulfilment status.",
};
