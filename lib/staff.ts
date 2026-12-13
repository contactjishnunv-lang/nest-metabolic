import { z } from "zod";

export const staffRoles = {
  doctor: "Doctor",
  "clinical-pharmacist": "Clinical pharmacist",
  nutritionist: "Nutritionist",
  "fitness-trainer": "Fitness trainer",
} as const;

const staffDetailsSchema = z.object({
  email: z.string().trim().max(254).email(),
  name: z.string().trim().min(2).max(120),
  role: z.enum(["doctor", "clinical-pharmacist", "nutritionist", "fitness-trainer"]),
  reason: z.string().trim().min(10).max(500),
}).strict();

export const staffChangeSchema = z.discriminatedUnion("action", [
  staffDetailsSchema.extend({ action: z.literal("approve") }),
  z.object({
    action: z.literal("revoke"),
    staffId: z.string().min(1).max(100),
    reason: z.string().trim().min(10).max(500),
  }).strict(),
]);

export const staffInvitationSchema = z.discriminatedUnion("action", [
  staffDetailsSchema.extend({ action: z.literal("invite") }),
  z.object({ action: z.literal("cancel"), id: z.string().uuid() }).strict(),
]);

export type StaffInvitation = {
  id: string;
  name: string;
  email: string;
  role: keyof typeof staffRoles;
  deliveryRecorded: boolean;
  expiresAt: string;
};

export type StaffRecord = {
  id: string;
  name: string;
  email: string;
  role: keyof typeof staffRoles;
  active: boolean;
};
