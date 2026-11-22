import { z } from "zod";

export const staffRoles = {
  doctor: "Doctor",
  "clinical-pharmacist": "Clinical pharmacist",
  nutritionist: "Nutritionist",
  "fitness-trainer": "Fitness trainer",
} as const;

export const staffChangeSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("approve"),
    email: z.string().trim().max(254).email(),
    name: z.string().trim().min(2).max(120),
    role: z.enum(["doctor", "clinical-pharmacist", "nutritionist", "fitness-trainer"]),
    reason: z.string().trim().min(10).max(500),
  }).strict(),
  z.object({
    action: z.literal("revoke"),
    staffId: z.string().min(1).max(100),
    reason: z.string().trim().min(10).max(500),
  }).strict(),
]);

export type StaffRecord = {
  id: string;
  name: string;
  email: string;
  role: keyof typeof staffRoles;
  active: boolean;
};
