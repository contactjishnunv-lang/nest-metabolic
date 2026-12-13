import { z } from "zod";

export const referralSpecialties = ["nutrition", "fitness", "pharmacy-review"] as const;
export type ReferralSpecialty = typeof referralSpecialties[number];

const bookingId = z.string().uuid();
const orderId = z.string().uuid();
const requestId = z.string().uuid();
const instructions = z.string().trim().min(5).max(1500);

export const consultationOrderSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("issue"), bookingId, requestId, testName: z.string().trim().min(2).max(160), instructions }).strict(),
  z.object({ action: z.literal("refer"), bookingId, requestId, specialty: z.enum(referralSpecialties), instructions, shareWithProvider: z.boolean().optional() }).strict(),
  z.object({ action: z.literal("cancel"), bookingId, orderId }).strict(),
  z.object({ action: z.literal("attach"), bookingId, orderId, documentId: z.string().uuid() }).strict(),
  z.object({ action: z.literal("review"), bookingId, orderId, summary: z.string().trim().min(10).max(2000), followUpRequired: z.boolean() }).strict(),
]);

export type ConsultationOrderChange = z.infer<typeof consultationOrderSchema>;
export type LabOrder = {
  id: string;
  testName: string;
  instructions: string;
  status: "ordered" | "cancelled" | "result-ready" | "reviewed";
  documentId: string | null;
  summary: string | null;
  followUpRequired: boolean | null;
};
export type ConsultationOrders = {
  assessmentId: string;
  orders: LabOrder[];
  referrals: { id: string; specialty: ReferralSpecialty; instructions: string }[];
};
