import "server-only";

import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createInitialPortalState } from "@/lib/portal/demo-data";
import { assertPatientAccess, assertPermission, PortalAccessError } from "@/lib/portal/permissions";
import type { AuditEvent, PortalSession, PortalState } from "@/lib/portal/types";

declare global {
  var __nestPortalDemoDatabase: DatabaseSync | undefined;
}

const schemaVersion = 1;

function databasePath() {
  if (process.env.NEST_PORTAL_DATA_PATH) return process.env.NEST_PORTAL_DATA_PATH;
  if (process.env.VERCEL) return path.join(tmpdir(), "nest-portal-demo-v1.sqlite");
  return path.join(process.cwd(), ".data", "portal-demo-v1.sqlite");
}

function database() {
  if (globalThis.__nestPortalDemoDatabase) return globalThis.__nestPortalDemoDatabase;
  const file = databasePath();
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS portal_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      schema_version INTEGER NOT NULL,
      revision INTEGER NOT NULL,
      state_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  const existing = db.prepare("SELECT id FROM portal_state WHERE id = 1").get();
  if (!existing) writeState(db, createInitialPortalState());
  globalThis.__nestPortalDemoDatabase = db;
  return db;
}

function writeState(db: DatabaseSync, state: PortalState) {
  db.prepare(`
    INSERT INTO portal_state (id, schema_version, revision, state_json, updated_at)
    VALUES (1, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET schema_version = excluded.schema_version, revision = excluded.revision,
      state_json = excluded.state_json, updated_at = excluded.updated_at
  `).run(schemaVersion, state.revision, JSON.stringify(state), new Date().toISOString());
}

export function getPortalState(): PortalState {
  const row = database().prepare("SELECT schema_version, state_json FROM portal_state WHERE id = 1").get() as { schema_version: number; state_json: string } | undefined;
  if (!row || row.schema_version !== schemaVersion) {
    const seeded = createInitialPortalState();
    writeState(database(), seeded);
    return seeded;
  }
  return JSON.parse(row.state_json) as PortalState;
}

function recordAudit(state: PortalState, session: PortalSession, action: string, entityType: string, entityId: string) {
  const event: AuditEvent = { id: `audit-${state.auditEvents.length + 1}-${Date.now()}`, at: new Date().toISOString(), actorId: session.user.id, role: session.role, action, entityType, entityId };
  state.auditEvents.unshift(event);
  state.revision += 1;
}

function nextId(prefix: string, items: Array<{ id: string }>) {
  const highest = items.reduce((max, item) => Math.max(max, Number(item.id.match(/(\d+)$/)?.[1] ?? 0)), 0);
  return `${prefix}-${String(highest + 1).padStart(3, "0")}`;
}

function ownPatientId(session: PortalSession) {
  if (session.role !== "patient" || !session.user.patientId) throw new PortalAccessError("This action is available only in the patient workspace.", 403);
  return session.user.patientId;
}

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

export function resetPortalState(session: PortalSession) {
  if (session.role !== "admin") throw new PortalAccessError("Only the administrator demo can reset the shared workspace.", 403);
  const state = createInitialPortalState();
  recordAudit(state, session, "demo.reset", "portal", "nest-demo");
  writeState(database(), state);
  return state.revision;
}

export function mutatePortalState(session: PortalSession, mutation: PortalMutation) {
  if (mutation.action === "demo.reset") return resetPortalState(session);
  const db = database();
  db.exec("BEGIN IMMEDIATE");
  try {
    const state = getPortalState();

    if (mutation.action === "appointment.reschedule") {
      assertPermission(session, "appointments:manage");
      const appointment = state.appointments.find((item) => item.id === mutation.appointmentId);
      if (!appointment) throw new PortalAccessError("Appointment not found.", 404);
      appointment.startsAt = mutation.startsAt;
      appointment.status = "scheduled";
      recordAudit(state, session, mutation.action, "appointment", appointment.id);
    }

    if (mutation.action === "appointment.complete") {
      const appointment = state.appointments.find((item) => item.id === mutation.appointmentId);
      if (!appointment) throw new PortalAccessError("Appointment not found.", 404);
      assertPatientAccess(state, session, appointment.patientId);
      if (session.role !== "doctor" && session.role !== "admin") throw new PortalAccessError("Only the assigned doctor or operations team can complete this appointment.");
      appointment.status = "completed";
      recordAudit(state, session, mutation.action, "appointment", appointment.id);
    }

    if (mutation.action === "review.submit") {
      const patientId = ownPatientId(session);
      const reviewId = nextId("review", state.pharmacistReviews);
      state.consents.push({ id: nextId("consent", state.consents), patientId, service: "GLP-1 Expert Review", version: "demo-v1", acceptedAt: new Date().toISOString(), status: "accepted" });
      state.questionnaireSubmissions.push({ id: nextId("questionnaire", state.questionnaireSubmissions), patientId, service: "GLP-1 Expert Review", submittedAt: new Date().toISOString(), medicationCount: mutation.medicationCount, concerns: mutation.concerns, patientQuestions: mutation.patientQuestions });
      state.pharmacistReviews.unshift({ id: reviewId, patientId, status: "queued", questionnaireScreens: 12, medicationCount: mutation.medicationCount, reportedConcerns: mutation.concerns, patientQuestions: mutation.patientQuestions });
      state.payments.unshift({ id: nextId("pay", state.payments), patientId, service: "GLP-1 Expert Review", amount: 99, status: "recorded", owner: "Nest" });
      recordAudit(state, session, mutation.action, "pharmacist-review", reviewId);
    }

    if (mutation.action === "review.assign") {
      if (session.role !== "admin") throw new PortalAccessError("Only an administrator can assign review work.", 403);
      const review = state.pharmacistReviews.find((item) => item.id === mutation.reviewId);
      const pharmacist = state.users.find((item) => item.id === mutation.pharmacistId && item.role === "clinical-pharmacist");
      if (!review || !pharmacist) throw new PortalAccessError("Review or pharmacist not found.", 404);
      review.pharmacistId = pharmacist.id;
      review.status = "scheduled";
      const assignment = state.assignments.find((item) => item.patientId === review.patientId && item.role === "clinical-pharmacist");
      if (assignment) assignment.professionalId = pharmacist.id;
      recordAudit(state, session, mutation.action, "pharmacist-review", review.id);
    }

    if (mutation.action === "review.complete") {
      assertPermission(session, "pharmacist-reviews:document");
      const review = state.pharmacistReviews.find((item) => item.id === mutation.reviewId);
      if (!review) throw new PortalAccessError("Review not found.", 404);
      assertPatientAccess(state, session, review.patientId);
      if (review.pharmacistId !== session.user.id) throw new PortalAccessError("This review is assigned to another pharmacist.");
      review.status = "completed";
      review.patientSummary = mutation.summary;
      review.professionalNote = "Fictional review completed. No diagnosis, prescription or treatment approval was created.";
      recordAudit(state, session, mutation.action, "pharmacist-review", review.id);
    }

    if (mutation.action === "consultation.book") {
      const patientId = ownPatientId(session);
      const doctorAssignment = state.assignments.find((item) => item.patientId === patientId && item.role === "doctor" && item.status === "active");
      if (!doctorAssignment) throw new PortalAccessError("No demo doctor is assigned.", 409);
      const appointmentId = nextId("appt", state.appointments);
      const consultationId = nextId("consult", state.consultations);
      state.consents.push({ id: nextId("consent", state.consents), patientId, service: "Doctor Consultation", version: "demo-v1", acceptedAt: new Date().toISOString(), status: "accepted" });
      state.appointments.push({ id: appointmentId, patientId, professionalId: doctorAssignment.professionalId, professionalRole: "doctor", service: "Independent doctor consultation", startsAt: mutation.startsAt, status: "scheduled" });
      state.consultations.unshift({ id: consultationId, patientId, doctorId: doctorAssignment.professionalId, appointmentId, status: "draft", presentingConcern: mutation.presentingConcern });
      state.payments.unshift({ id: nextId("pay", state.payments), patientId, service: "Doctor Consultation", amount: 499, status: "recorded", owner: "Nest" });
      recordAudit(state, session, mutation.action, "consultation", consultationId);
    }

    if (mutation.action === "consultation.complete") {
      assertPermission(session, "consultations:document");
      const consultation = state.consultations.find((item) => item.id === mutation.consultationId);
      if (!consultation) throw new PortalAccessError("Consultation not found.", 404);
      assertPatientAccess(state, session, consultation.patientId);
      if (consultation.doctorId !== session.user.id) throw new PortalAccessError("This consultation is assigned to another doctor.");
      consultation.status = "completed";
      consultation.assessment = "Fictional clinician assessment recorded for workflow demonstration.";
      consultation.plan = "Clinician-guided follow-up recorded. No automatic medicine decision was generated.";
      consultation.patientSummary = mutation.patientSummary;
      const appointment = state.appointments.find((item) => item.id === consultation.appointmentId);
      if (appointment) appointment.status = "completed";
      const createReferral = (discipline: "nutritionist" | "fitness-trainer") => {
        const assignment = state.assignments.find((item) => item.patientId === consultation.patientId && item.role === discipline);
        if (!assignment) throw new PortalAccessError(`No ${discipline} is assigned to this fictional patient.`, 409);
        const referralId = nextId("referral", state.referrals);
        state.referrals.unshift({ id: referralId, patientId: consultation.patientId, consultationId: consultation.id, createdBy: session.user.id, discipline, assignedTo: assignment.professionalId, reason: "Clinician referral following the fictional consultation.", status: "sent" });
        if (discipline === "nutritionist") state.nutritionPlans.unshift({ id: nextId("nutrition", state.nutritionPlans), patientId: consultation.patientId, nutritionistId: assignment.professionalId, status: "referred", title: "Personalised nutrition plan", goals: ["Regular protein intake", "Hydration through the day"], notes: "Referral received. Draft plan pending." });
        else state.fitnessPlans.unshift({ id: nextId("fitness", state.fitnessPlans), patientId: consultation.patientId, trainerId: assignment.professionalId, status: "referred", title: "Progressive movement plan", activities: ["Comfortable walking"], restrictions: ["Follow clinician-provided limits"] });
      };
      if (mutation.referNutrition) createReferral("nutritionist");
      if (mutation.referFitness) createReferral("fitness-trainer");
      recordAudit(state, session, mutation.action, "consultation", consultation.id);
    }

    if (mutation.action === "nutrition.save" || mutation.action === "nutrition.publish" || mutation.action === "nutrition.followup") {
      assertPermission(session, "nutrition-plans:manage");
      const plan = state.nutritionPlans.find((item) => item.id === mutation.planId);
      if (!plan) throw new PortalAccessError("Nutrition plan not found.", 404);
      assertPatientAccess(state, session, plan.patientId);
      if (plan.nutritionistId !== session.user.id) throw new PortalAccessError("This nutrition plan is assigned to another professional.");
      if (mutation.action === "nutrition.save") { plan.notes = mutation.notes; plan.status = "draft"; }
      if (mutation.action === "nutrition.publish") { plan.status = "published"; state.referrals.filter((item) => item.patientId === plan.patientId && item.discipline === "nutritionist").forEach((item) => { item.status = "completed"; }); }
      if (mutation.action === "nutrition.followup") { plan.followUp = mutation.followUp; plan.status = "revision-due"; }
      recordAudit(state, session, mutation.action, "nutrition-plan", plan.id);
    }

    if (mutation.action === "fitness.save" || mutation.action === "fitness.publish" || mutation.action === "fitness.followup") {
      assertPermission(session, "fitness-plans:manage");
      const plan = state.fitnessPlans.find((item) => item.id === mutation.planId);
      if (!plan) throw new PortalAccessError("Activity plan not found.", 404);
      assertPatientAccess(state, session, plan.patientId);
      if (plan.trainerId !== session.user.id) throw new PortalAccessError("This activity plan is assigned to another professional.");
      if (mutation.action === "fitness.save") { plan.restrictions = mutation.restrictions; plan.status = "draft"; }
      if (mutation.action === "fitness.publish") { plan.status = "published"; state.referrals.filter((item) => item.patientId === plan.patientId && item.discipline === "fitness-trainer").forEach((item) => { item.status = "completed"; }); }
      if (mutation.action === "fitness.followup") plan.followUp = mutation.followUp;
      recordAudit(state, session, mutation.action, "fitness-plan", plan.id);
    }

    if (mutation.action === "escalation.create") {
      if (!["doctor", "clinical-pharmacist", "nutritionist", "fitness-trainer"].includes(session.role)) throw new PortalAccessError("This role cannot create a clinical escalation.");
      assertPatientAccess(state, session, mutation.patientId);
      const doctorAssignment = state.assignments.find((assignment) => assignment.patientId === mutation.patientId && assignment.role === "doctor");
      if (!doctorAssignment) throw new PortalAccessError("No assigned fictional doctor is available.", 409);
      const id = nextId("esc", state.escalations);
      state.escalations.unshift({ id, patientId: mutation.patientId, raisedBy: session.user.id, assignedDoctorId: doctorAssignment.professionalId, severity: "priority", concern: mutation.concern, status: "open" });
      recordAudit(state, session, mutation.action, "safety-escalation", id);
    }

    if (mutation.action === "escalation.acknowledge") {
      assertPermission(session, "escalations:respond");
      const escalation = state.escalations.find((item) => item.id === mutation.escalationId);
      if (!escalation) throw new PortalAccessError("Escalation not found.", 404);
      assertPatientAccess(state, session, escalation.patientId);
      if (escalation.assignedDoctorId !== session.user.id) throw new PortalAccessError("This escalation is assigned to another doctor.");
      escalation.status = "acknowledged";
      escalation.response = mutation.response;
      recordAudit(state, session, mutation.action, "safety-escalation", escalation.id);
    }

    if (mutation.action === "prescription.submit") {
      const patientId = ownPatientId(session);
      const id = nextId("rx", state.prescriptionRequests);
      state.consents.push({ id: nextId("consent", state.consents), patientId, service: "Prescription Assistance", version: "demo-v1", acceptedAt: new Date().toISOString(), status: "accepted" });
      state.prescriptionRequests.unshift({ id, patientId, pharmacyOrganization: "Harbour Licensed Pharmacy Demo", prescriptionReference: mutation.prescriptionReference, verificationStatus: "queued", fulfillmentStatus: "not-started", coldChainRequired: mutation.coldChainRequired });
      recordAudit(state, session, mutation.action, "prescription-request", id);
    }

    if (mutation.action === "prescription.verify") {
      assertPermission(session, "prescriptions:verify");
      const request = state.prescriptionRequests.find((item) => item.id === mutation.requestId && item.pharmacyOrganization === session.user.organization);
      if (!request) throw new PortalAccessError("Prescription request not found.", 404);
      request.verificationStatus = mutation.stock === "unavailable" ? "clarification-required" : "verified";
      recordAudit(state, session, mutation.action, "prescription-request", request.id);
    }

    if (mutation.action === "quotation.issue") {
      assertPermission(session, "quotations:manage");
      const request = state.prescriptionRequests.find((item) => item.id === mutation.requestId);
      if (!request || request.pharmacyOrganization !== session.user.organization) throw new PortalAccessError("Prescription request not found.", 404);
      if (request.verificationStatus !== "verified") throw new PortalAccessError("Verify the fictional prescription before issuing a quotation.", 409);
      const quotationId = request.quotationId ?? nextId("quote", state.quotations);
      let quotation = state.quotations.find((item) => item.id === quotationId);
      if (!quotation) {
        quotation = { id: quotationId, requestId: request.id, product: "Fictional prescribed product", strength: "Test strength", quantity: "One demonstration pack", stock: "available", productPrice: mutation.productPrice, deliveryCharge: 90, tax: 0, status: "issued" };
        state.quotations.push(quotation);
      } else { quotation.productPrice = mutation.productPrice; quotation.status = "issued"; }
      request.quotationId = quotationId;
      request.fulfillmentStatus = "awaiting-acceptance";
      recordAudit(state, session, mutation.action, "pharmacy-quotation", quotationId);
    }

    if (mutation.action === "quotation.accept") {
      assertPermission(session, "own-prescription-assistance:manage");
      const quotation = state.quotations.find((item) => item.id === mutation.quotationId);
      const request = quotation && state.prescriptionRequests.find((item) => item.id === quotation.requestId);
      if (!quotation || !request) throw new PortalAccessError("Quotation not found.", 404);
      assertPatientAccess(state, session, request.patientId);
      quotation.status = "accepted";
      request.fulfillmentStatus = "payment-confirmed";
      recordAudit(state, session, mutation.action, "pharmacy-quotation", quotation.id);
    }

    if (mutation.action === "fulfilment.advance") {
      assertPermission(session, "fulfilment:manage");
      const request = state.prescriptionRequests.find((item) => item.id === mutation.requestId);
      if (!request || request.pharmacyOrganization !== session.user.organization) throw new PortalAccessError("Prescription request not found.", 404);
      const order = ["not-started", "awaiting-acceptance", "payment-confirmed", "dispensed", "packed", "dispatched", "delivered"] as const;
      const current = order.indexOf(request.fulfillmentStatus as (typeof order)[number]);
      request.fulfillmentStatus = order[Math.min(Math.max(current, 1) + 1, order.length - 1)];
      recordAudit(state, session, mutation.action, "prescription-request", request.id);
    }

    writeState(db, state);
    db.exec("COMMIT");
    return state.revision;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
