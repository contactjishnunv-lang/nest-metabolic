import type { PortalRole, PortalSession, PortalState } from "@/lib/portal/types";

export const permissionMatrix: Record<PortalRole, string[]> = {
  admin: [
    "patients:administrative-read",
    "appointments:manage",
    "professionals:manage",
    "memberships:manage",
    "service-payments:read",
    "quality:manage",
    "audit:read",
  ],
  patient: [
    "own-record:read",
    "own-appointments:manage",
    "own-care-plans:read",
    "own-prescription-assistance:manage",
    "own-membership:read",
  ],
  doctor: [
    "assigned-patients:clinical-read",
    "consultations:document",
    "referrals:create",
    "escalations:respond",
    "synthetic-prescription:draft",
  ],
  "clinical-pharmacist": [
    "assigned-patients:medication-read",
    "pharmacist-reviews:document",
    "counselling:document",
    "escalations:create",
  ],
  nutritionist: [
    "assigned-patients:nutrition-read",
    "nutrition-plans:manage",
    "nutrition-escalations:create",
  ],
  "fitness-trainer": [
    "assigned-patients:activity-read",
    "fitness-plans:manage",
    "safety-escalations:create",
  ],
  pharmacy: [
    "assigned-prescriptions:read",
    "prescriptions:verify",
    "quotations:manage",
    "fulfilment:manage",
  ],
};

export function hasPermission(session: PortalSession, permission: string) {
  return permissionMatrix[session.role].includes(permission);
}

export function canAccessPatient(state: PortalState, session: PortalSession, patientId: string) {
  if (session.role === "patient") return session.user.patientId === patientId;
  if (session.role === "admin") return true;
  if (session.role === "pharmacy") {
    return state.prescriptionRequests.some((request) => request.patientId === patientId && request.pharmacyOrganization === session.user.organization);
  }
  return state.assignments.some((assignment) => assignment.patientId === patientId && assignment.professionalId === session.user.id && assignment.status !== "completed");
}

export function assertPermission(session: PortalSession, permission: string) {
  if (!hasPermission(session, permission)) throw new PortalAccessError("This demo role is not permitted to perform that action.", 403);
}

export function assertPatientAccess(state: PortalState, session: PortalSession, patientId: string) {
  if (!canAccessPatient(state, session, patientId)) throw new PortalAccessError("This fictional record is outside the current role assignment.", 403);
}

export class PortalAccessError extends Error {
  constructor(message: string, public status = 403) {
    super(message);
  }
}
