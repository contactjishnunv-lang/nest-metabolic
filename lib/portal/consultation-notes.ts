import { z } from "zod";

const bookingFields = {
  bookingId: z.string().uuid(),
  revision: z.number().int().min(0).max(2147483646),
};

export const consultationChangeSchema = z.discriminatedUnion("action", [
  z.object({
    ...bookingFields,
    action: z.literal("save"),
    clinicalNote: z.string().trim().min(10).max(4000),
    patientSummary: z.string().trim().min(10).max(2000),
    followUp: z.object({
      date: z.string().date(),
      instructions: z.string().trim().min(10).max(1000),
    }).strict().nullable(),
  }).strict(),
  z.object({ ...bookingFields, action: z.literal("sign"), revision: bookingFields.revision.min(1) }).strict(),
]);

export type ConsultationChange = z.infer<typeof consultationChangeSchema>;
export type ConsultationNote = {
  revision?: number;
  clinicalNote?: string;
  patientSummary: string;
  followUp: { date: string; instructions: string } | null;
  signedAt: string | null;
};
