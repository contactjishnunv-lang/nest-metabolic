# Portal role-permission matrix

| Capability | Admin | Patient | Doctor | Pharmacist | Nutritionist | Trainer | Pharmacy |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Administrative patient details | All fictional records | Own | Assigned | Assigned minimum | Assigned minimum | Assigned minimum | Transaction minimum |
| Full clinical notes | No default access | Own released summaries | Assigned | No | No | No | No |
| Appointments | Manage operations | Own | Assigned | Assigned | Assigned | Assigned | No |
| Doctor consultation documentation | No | Released summary | Assigned author | No | No | No | No |
| Pharmacist review documentation | Status only | Released summary | Relevant summary | Assigned author | No | No | No |
| Nutrition plan | Status only | Published own | Assigned read | No | Assigned author | No | No |
| Activity plan | Status only | Published own | Assigned read | No | No | Assigned author | No |
| Membership and Nest service payment | Manage / read | Own | No | No | No | No | No |
| Prescription-assistance request | Administrative status | Own | No default | No | No | No | Assigned transaction |
| Pharmacy quotation and fulfilment | Administrative status | Own | No | No | No | No | Assigned author |
| Safety escalation | Restricted status | No clinical incident feed | Assigned response | Assigned create | Assigned create | Assigned create | No |
| Audit events | Operational audit | Own actor events | Own actor events | Own actor events | Own actor events | Own actor events | Own actor events |

## Enforcement notes

- Menu visibility is not the security control. Route checks, filtered server snapshots and API mutation checks are independent.
- Patient ownership is checked using the session user’s `patientId`.
- Professional access is checked using active or pending care assignments.
- Pharmacy access is checked using the assigned fictional pharmacy organisation.
- Admin access is operational by default. Consultation notes and unrestricted clinical incident content are omitted or redacted.
- No role has an automatic GLP-1 eligibility, prescribing, substitution or dose-escalation action.
- Demo role switching is disabled in production unless the server-only `NEST_PORTAL_DEMO_ENABLED=true` flag is explicitly configured for an isolated test deployment.
