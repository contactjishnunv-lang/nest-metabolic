import { z } from "zod";
import type { IntakeRecord } from "@/lib/intake";

export const schedulingNoticeVersion = "scheduling-preview-v2";
export const schedulingNotice = "I agree to reserve this 30-minute appointment and allow the doctor I book to review my assessment and its attached files if it has no reviewer.";

export const scheduleChangeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("publish"), startsAt: z.string().datetime({ offset: true }) }).strict(),
  z.object({ action: z.literal("withdraw"), slotId: z.string().uuid() }).strict(),
  z.object({
    action: z.literal("book"), slotId: z.string().uuid(), assessmentId: z.string().uuid(),
    requestId: z.string().uuid(), consent: z.literal(true), noticeVersion: z.literal(schedulingNoticeVersion).optional(),
  }).strict(),
  z.object({ action: z.literal("cancel"), bookingId: z.string().uuid() }).strict(),
  z.object({ action: z.literal("attended"), bookingId: z.string().uuid() }).strict(),
  z.object({ action: z.literal("no-show"), bookingId: z.string().uuid() }).strict(),
]);

export type ScheduleChange = z.infer<typeof scheduleChangeSchema>;
export type ScheduleSlot = {
  id: string;
  startsAt: string;
  doctorName: string;
  status: "available" | "booked";
};
export type ScheduleBooking = {
  id: string;
  startsAt: string;
  doctorName: string;
  assessmentReviewerName?: string;
  patientName: string;
  assessmentId: string;
  status: "booked" | "cancelled" | "attended" | "no-show";
};
export type BookedAssessment = Pick<IntakeRecord, "id" | "status" | "assignedDoctorId"> & { revision: number };
export type Schedule = {
  asOf: string;
  slots: ScheduleSlot[];
  bookings: ScheduleBooking[];
  bookedAssessment?: BookedAssessment;
};
