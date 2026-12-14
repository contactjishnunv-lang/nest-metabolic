export type InvestigationRequestStatus = "not-required" | "clinician-requested" | "awaiting-patient-decision" | "cancelled-by-clinician" | "clinician-amended";
export type LaboratoryBookingStatus = "not-booked" | "requested" | "confirmed" | "rescheduled" | "cancelled" | "failed";
export type SampleCollectionStatus = "not-scheduled" | "scheduled" | "collected" | "collection-failed" | "recollection-required";
export type LaboratoryReportStatus = "awaiting" | "available-to-patient" | "securely-received" | "awaiting-clinician-review" | "reviewed" | "more-information-required";
export type ClinicalAssessmentStatus = "initial-consultation-completed" | "awaiting-tests" | "awaiting-review" | "additional-consultation-required" | "clinically-completed" | "referred-or-escalated";

export type LaboratoryIntegrationMode = {
  id: "external" | "partner-assisted" | "api";
  name: string;
  availability: "prototype" | "approval-required" | "future";
  summary: string;
  responsibility: string;
};

export const laboratoryIntegrationModes: LaboratoryIntegrationMode[] = [
  {
    id: "external",
    name: "External booking",
    availability: "prototype",
    summary: "The patient uses a qualified laboratory independently and returns through an approved report channel.",
    responsibility: "The laboratory controls booking, collection, payment, testing and reporting.",
  },
  {
    id: "partner-assisted",
    name: "Partner-assisted booking",
    availability: "approval-required",
    summary: "A contracted laboratory may receive the authorized request and necessary booking details through an approved process.",
    responsibility: "The laboratory confirms serviceability, price, booking and its own invoice.",
  },
  {
    id: "api",
    name: "Full provider integration",
    availability: "future",
    summary: "A provider adapter may coordinate verified catalogue, availability, booking and report states.",
    responsibility: "Implementation requires official contractual API documentation, credentials and security approval.",
  },
];

export type LaboratoryProviderAdapterDescriptor = {
  providerId: string;
  legalName: string;
  contracted: true;
  capabilities: Array<"catalogue" | "pricing" | "serviceability" | "booking" | "rescheduling" | "cancellation" | "payment-status" | "collection-status" | "report-retrieval" | "critical-result-notification">;
};

// Intentionally empty until a signed agreement and verified provider documentation exist.
export const configuredLaboratoryProviders: LaboratoryProviderAdapterDescriptor[] = [];

export const fictionalInvestigationSnapshot = {
  reference: "INV-DEMO-2048",
  requestedItems: 2,
  requestStatus: "clinician-requested" as InvestigationRequestStatus,
  bookingStatus: "not-booked" as LaboratoryBookingStatus,
  collectionStatus: "not-scheduled" as SampleCollectionStatus,
  reportStatus: "awaiting" as LaboratoryReportStatus,
  assessmentStatus: "awaiting-tests" as ClinicalAssessmentStatus,
  preparation: "Follow the instructions supplied by the treating clinician or selected laboratory.",
  isFictional: true,
} as const;

export const laboratoryExceptionGroups = [
  {
    title: "Booking and location",
    items: [
      { issue: "Laboratory unavailable in the patient's PIN code", owner: "Laboratory or coordination team", response: "Offer another qualified laboratory or let the patient arrange testing independently." },
      { issue: "Collection slot unavailable or missed", owner: "Laboratory", response: "Provide verified rescheduling or cancellation information without changing the clinical request." },
      { issue: "Booking cancellation", owner: "Laboratory", response: "Confirm the cancellation through the laboratory's approved channel and explain any laboratory terms to the patient." },
      { issue: "Laboratory refund request", owner: "Laboratory", response: "Direct the patient to the laboratory that issued the invoice and show its verified support route when available." },
      { issue: "Patient changes laboratory or declines testing", owner: "Patient and treating clinician", response: "Record the choice and return clinical questions to the treating clinician." },
      { issue: "Provider integration outage", owner: "ObeNext operations and laboratory", response: "Show an accurate service notice and preserve the independent laboratory route." },
    ],
  },
  {
    title: "Collection and report",
    items: [
      { issue: "Collection failure or recollection required", owner: "Laboratory", response: "The laboratory explains the failure and arranges the next operational step." },
      { issue: "Report delayed", owner: "Laboratory", response: "Communicate the verified delay. Do not create an automatic medical conclusion." },
      { issue: "Wrong, unreadable or duplicate report", owner: "Administrative review", response: "Request a corrected document without interpreting clinical content." },
      { issue: "Incorrect patient details", owner: "Laboratory and authorized support", response: "Pause sharing and correct identity information through an approved process." },
    ],
  },
  {
    title: "Clinical responsibility and consent",
    items: [
      { issue: "Patient withdraws sharing consent", owner: "Privacy and clinical operations", response: "Stop further sharing where applicable and explain any effect on the open assessment." },
      { issue: "Treating clinician unavailable", owner: "Clinical operations", response: "Use an approved handover with patient communication and verified professional responsibility." },
      { issue: "Potentially critical report", owner: "Authorized clinician and laboratory", response: "Use the agreed urgent escalation procedure. Do not wait for routine payment or booking." },
      { issue: "Assessment deadline exceeded", owner: "Treating clinician and operations", response: "Review delays and clinically justified extensions. Do not auto-complete the episode." },
    ],
  },
] as const;
