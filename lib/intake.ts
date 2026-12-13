import { z } from "zod";

export const INTAKE_NOTICE_VERSION = "assessment-preview-v1";
export const INTAKE_NOTICE = "I agree that my fictional profile and assessment answers will be stored in the Nest Metabolic development database and made available to authorized operations staff and assigned reviewers for testing. This is not a medical consultation, emergency service, appointment or payment.";

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  age: z.number().int().min(18).max(120),
  heightCm: z.number().min(80).max(250),
  weightKg: z.number().min(20).max(400),
  preferredLanguage: z.enum(["English", "Malayalam", "Hindi", "Other"]),
  phone: z.string().trim().max(20).regex(/^[+\d ()-]*$/).default(""),
}).strict();
export type OnboardingInput = z.infer<typeof onboardingSchema>;

const numericAnswer = (minimum: number, maximum: number, integer = false) =>
  z.string().trim().min(1).max(12).refine(value => {
    const number = Number(value);
    return Number.isFinite(number) && number >= minimum && number <= maximum && (!integer || (Number.isInteger(number) && /^[0-9]+$/.test(value)));
  }, "Enter a valid value within the supported range.");

export const assessmentAnswersSchema = z.object({
  age: numericAnswer(18, 120, true),
  sex: z.enum(["Female", "Male", "Intersex / another variation", "Prefer to discuss with clinician"]),
  height: numericAnswer(80, 250),
  weight: numericAnswer(20, 400),
  goal: z.enum(["Improve metabolic health", "Manage weight", "Understand appetite patterns", "Support a diagnosed condition"]),
  concerns: z.string().trim().min(1).max(2000),
  history: z.string().trim().min(1).max(4000),
  medications: z.string().trim().min(1).max(4000),
  risk1: z.enum(["Yes", "No", "Not sure"]),
  risk2: z.enum(["Yes", "No", "Not applicable / prefer to discuss"]),
  diet: z.enum(["Vegetarian", "Non-vegetarian", "Vegan", "Mixed diet", "Other / prefer to discuss"]),
  activity: z.enum(["Mostly seated", "Light activity", "Moderate activity", "High activity"]),
  sleep: z.enum(["Under 5 hours", "5-6 hours", "7-8 hours", "Over 8 hours", "Varies significantly"]),
}).strict();
export type AssessmentAnswers = z.infer<typeof assessmentAnswersSchema>;

export const assessmentSubmissionSchema = z.object({
  requestId: z.string().uuid(),
  answers: assessmentAnswersSchema,
  reports: z.object({
    choice: z.enum(["have", "none"]),
    laboratoryPathway: z.enum(["", "own", "partner", "later"]),
    laboratoryName: z.string().trim().max(100),
    approximateDate: z.string().max(7).regex(/^(\d{4}-(0[1-9]|1[0-2]))?$/),
  }).strict(),
  planInterest: z.enum(["start", "progress"]).nullable(),
  consent: z.literal(true),
  noticeVersion: z.literal(INTAKE_NOTICE_VERSION),
}).strict();

export const assessmentUpdateSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve-intake"), assessmentId: z.string().uuid() }).strict(),
  z.object({ action: z.literal("assign"), assessmentId: z.string().uuid(), doctorId: z.string().min(1).max(100) }).strict(),
  z.object({ action: z.literal("review"), assessmentId: z.string().uuid(), patientSummary: z.string().trim().min(10).max(2000) }).strict(),
]);
export type AssessmentUpdate = z.infer<typeof assessmentUpdateSchema>;

export type IntakeRecord = {
  id: string;
  patientId: string;
  patientName: string;
  status: "submitted" | "assigned" | "reviewed";
  submittedAt: string;
  assignedDoctorId: string | null;
  planInterest: "start" | "progress" | null;
  patientSummary: string | null;
  intakeApproval?: "legacy" | "pending" | "approved";
  intakeDetails?: { city: string; preferredLanguage: string; consentRecorded: boolean };
  answers?: AssessmentAnswers;
  reports?: z.infer<typeof assessmentSubmissionSchema>["reports"];
  consentVersion?: string;
};
