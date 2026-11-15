# Nest Metabolic care operations platform architecture

> Historical prototype milestone. Database and access details are superseded by
> [Supabase portal storage](supabase-portal.md).

## Runtime layout

```text
/portal                         demo role selector
/portal/admin                   operations view
/portal/patient                 patient view
/portal/doctor                  doctor view
/portal/clinical-pharmacist     pharmacist review view
/portal/nutritionist            nutrition view
/portal/fitness-trainer         activity view
/portal/pharmacy                independent pharmacy view
/portal/dashboard               preserved legacy patient dashboard / role-aware entry
/api/portal/demo-session        server-issued HttpOnly demo role session
/api/portal/state               filtered snapshots and authorised mutations
```

## Trust boundaries

1. A role is selected only while portal demo mode is enabled.
2. The server validates the role and issues a four-hour, HttpOnly, SameSite Strict cookie.
3. A requested role route is checked against the session on the server. Mismatched routes redirect to the permitted workspace.
4. Every API mutation validates input with Zod, checks same-origin requests, checks role permissions, then checks the patient-to-professional relationship or pharmacy organisation.
5. Snapshots are filtered on the server before reaching the browser. Admin clinical fields are redacted or omitted, and professional views contain assigned fictional patients only.
6. Each successful mutation increments a shared revision and adds an audit event.

## Shared data and workflows

The demo state connects 14 patients, professionals, assignments, appointments, pharmacist reviews, consultations, nutrition plans, activity plans, memberships, Nest service payments, pharmacy requests, quotations and safety escalations.

Implemented demonstrations include:

- Admin appointment rescheduling updates the same appointment seen by the assigned professional and patient.
- Pharmacist review completion releases an authorised patient summary without diagnosis or prescribing.
- Doctor consultation completion releases a patient summary without automatically creating a prescription.
- Nutrition and activity plan publication makes the plan patient-visible.
- Trainer safety escalation appears in the assigned doctor workflow and can be acknowledged.
- Pharmacy quotation issue appears in the patient portal; patient acceptance advances the pharmacy-controlled status; the pharmacy advances fulfilment.

## Service and financial boundaries

- GLP-1 Expert Review: ₹99, independent service, no automatic credit.
- Doctor Consultation: ₹499.
- Nest Start: ₹3,999.
- Nest Progress: ₹10,999.
- Prescription assistance remains independent.
- Medicine-sale transactions and quotation totals are pharmacy-controlled and are not included as Nest service revenue.

## Production migration

Replace the demo session and global in-memory store with a verified identity provider, durable relational database, row-level ownership rules, append-only clinical versioning, secure object storage, consent records, key management, observability redaction, retention controls, backup and disaster recovery. Keep the API permission and snapshot boundaries as architectural seams, but subject them to formal threat modelling and review.
