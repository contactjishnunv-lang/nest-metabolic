export type PortalMutation =
  | { action: "appointment.reschedule"; appointmentId: string; startsAt: string }
  | { action: "appointment.complete"; appointmentId: string }
  | { action: "review.submit"; consent: true; medicationCount: number; concerns: string[]; patientQuestions: string[] }
  | { action: "review.assign"; reviewId: string; pharmacistId: string }
  | { action: "review.complete"; reviewId: string; summary: string }
  | { action: "consultation.book"; consent: true; startsAt: string; presentingConcern: string }
  | { action: "consultation.complete"; consultationId: string; patientSummary: string; referNutrition: boolean; referFitness: boolean }
  | { action: "nutrition.save"; planId: string; notes: string }
  | { action: "nutrition.publish"; planId: string }
  | { action: "nutrition.followup"; planId: string; followUp: string }
  | { action: "fitness.save"; planId: string; restrictions: string[] }
  | { action: "fitness.publish"; planId: string }
  | { action: "fitness.followup"; planId: string; followUp: string }
  | { action: "escalation.create"; patientId: string; concern: string }
  | { action: "escalation.acknowledge"; escalationId: string; response: string }
  | { action: "prescription.submit"; consent: true; prescriptionReference: string; coldChainRequired: boolean }
  | { action: "prescription.verify"; requestId: string; stock: "available" | "limited" | "unavailable" }
  | { action: "quotation.issue"; requestId: string; productPrice: number }
  | { action: "quotation.accept"; quotationId: string }
  | { action: "fulfilment.advance"; requestId: string }
  | { action: "demo.reset" };
