import { permissionMatrix, canAccessPatient } from "@/lib/portal/permissions";
import { getPortalState } from "@/lib/portal/demo-store";
import type { PortalSession, PortalSnapshot } from "@/lib/portal/types";

export function getPortalSnapshot(session: PortalSession): PortalSnapshot {
  const state = getPortalState();
  const patientIds = new Set(state.patients.filter((patient) => canAccessPatient(state, session, patient.id)).map((patient) => patient.id));
  const isAdmin = session.role === "admin";
  const isPharmacy = session.role === "pharmacy";

  return {
    revision: state.revision,
    currentUser: session.user,
    visibleUsers: state.users.filter((user) => isAdmin ? user.role !== "patient" : user.id === session.user.id || user.role === "doctor"),
    permissions: permissionMatrix[session.role],
    patients: state.patients.filter((patient) => patientIds.has(patient.id)),
    assignments: state.assignments.filter((assignment) => patientIds.has(assignment.patientId) && (isAdmin || assignment.professionalId === session.user.id || session.role === "patient")),
    appointments: state.appointments.filter((appointment) => patientIds.has(appointment.patientId) && (isAdmin || session.role === "patient" || appointment.professionalId === session.user.id)),
    pharmacistReviews: state.pharmacistReviews.filter((review) => patientIds.has(review.patientId) && (session.role === "patient" || isAdmin || review.pharmacistId === session.user.id)).map((review) => isAdmin ? { ...review, professionalNote: undefined, patientQuestions: [], reportedConcerns: [] } : session.role === "patient" ? { ...review, professionalNote: undefined } : review),
    consents: state.consents.filter((consent) => patientIds.has(consent.patientId) && (session.role === "patient" || isAdmin)),
    questionnaireSubmissions: state.questionnaireSubmissions.filter((submission) => patientIds.has(submission.patientId) && (session.role === "patient" || session.role === "clinical-pharmacist" || isAdmin)).map((submission) => isAdmin ? { ...submission, concerns: [], patientQuestions: [] } : submission),
    consultations: state.consultations.filter((consultation) => patientIds.has(consultation.patientId) && (session.role === "patient" || (session.role === "doctor" ? consultation.doctorId === session.user.id : isAdmin))).map((consultation) => session.role === "patient" || isAdmin ? { ...consultation, assessment: undefined, plan: undefined, presentingConcern: isAdmin ? "Restricted clinical consultation" : consultation.presentingConcern } : consultation),
    referrals: state.referrals.filter((referral) => patientIds.has(referral.patientId) && (session.role === "patient" || session.role === "doctor" || isAdmin || referral.assignedTo === session.user.id)).map((referral) => isAdmin ? { ...referral, reason: "Restricted clinical referral" } : referral),
    nutritionPlans: state.nutritionPlans.filter((plan) => patientIds.has(plan.patientId) && (session.role === "patient" ? ["published", "revision-due"].includes(plan.status) : session.role === "nutritionist" ? plan.nutritionistId === session.user.id : session.role === "doctor" || isAdmin)).map((plan) => isAdmin ? { ...plan, goals: [], notes: "Restricted clinical plan", followUp: undefined } : plan),
    fitnessPlans: state.fitnessPlans.filter((plan) => patientIds.has(plan.patientId) && (session.role === "patient" ? plan.status === "published" : session.role === "fitness-trainer" ? plan.trainerId === session.user.id : session.role === "doctor" || isAdmin)).map((plan) => isAdmin ? { ...plan, activities: [], restrictions: [], followUp: undefined } : plan),
    prescriptionRequests: state.prescriptionRequests.filter((request) => patientIds.has(request.patientId) && (isPharmacy ? request.pharmacyOrganization === session.user.organization : session.role === "patient" || isAdmin)),
    quotations: state.quotations.filter((quote) => state.prescriptionRequests.some((request) => request.id === quote.requestId && patientIds.has(request.patientId))),
    memberships: state.memberships.filter((membership) => patientIds.has(membership.patientId)),
    payments: state.payments.filter((payment) => patientIds.has(payment.patientId) && (isAdmin || session.role === "patient")),
    escalations: state.escalations.filter((escalation) => patientIds.has(escalation.patientId) && (isAdmin || (session.role === "doctor" ? escalation.assignedDoctorId === session.user.id : session.role !== "patient" && session.role !== "pharmacy"))).map((escalation) => isAdmin ? { ...escalation, concern: "Restricted clinical incident", response: undefined } : escalation),
    auditEvents: isAdmin ? state.auditEvents.slice(0, 20) : state.auditEvents.filter((event) => event.actorId === session.user.id).slice(0, 10),
  };
}
