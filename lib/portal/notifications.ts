import { z } from "zod";

export const notificationChangeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("read"), id: z.string().uuid() }).strict(),
  z.object({ action: z.literal("read-all") }).strict(),
]);

export type NotificationChange = z.infer<typeof notificationChangeSchema>;
export type Notification = {
  id: string;
  bookingId: string;
  kind: "appointment-booked" | "appointment-cancelled" | "consultation-summary" | "lab-report-submitted" | "lab-review-published";
  createdAt: string;
  readAt: string | null;
};
export type Inbox = { unreadCount: number; notifications: Notification[] };
