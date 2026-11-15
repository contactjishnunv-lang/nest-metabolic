const baseUrl = process.argv.slice(2).find((argument) => !argument.startsWith("--")) ?? "http://127.0.0.1:5173";
const verifyOnly = process.argv.includes("--verify-only");
const authCookie = process.env.NEST_TEST_AUTH_COOKIE;
if (!authCookie) throw new Error("Set NEST_TEST_AUTH_COOKIE to a signed-in test account's Supabase cookie header. Credentials are never printed. Use --verify-only to avoid resetting fictional records.");

async function login(role) {
  const response = await fetch(`${baseUrl}/api/portal/demo-session`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: authCookie },
    body: JSON.stringify({ role }),
  });
  if (!response.ok) throw new Error(`Login failed for ${role}: ${response.status}`);
  return authCookie + "; " + (response.headers.get("set-cookie")?.split(";", 1)[0] ?? "");
}

async function state(cookie, body) {
  const response = await fetch(`${baseUrl}/api/portal/state`, {
    method: body ? "POST" : "GET",
    headers: { Cookie: cookie, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(`${body?.action ?? "state"} failed: ${response.status} ${payload.error ?? ""}`);
  return payload;
}

const cookies = {};
for (const role of ["admin", "patient", "doctor", "clinical-pharmacist", "nutritionist", "fitness-trainer", "pharmacy"]) cookies[role] = await login(role);

if (!verifyOnly) {
  await state(cookies.admin, { action: "demo.reset" });

  await state(cookies.patient, { action: "review.submit", consent: true, medicationCount: 2, concerns: ["Medication timing"], patientQuestions: ["What should I discuss with my doctor?"] });
  await state(cookies.patient, { action: "consultation.book", consent: true, startsAt: "2026-11-12T10:30:00+05:30", presentingConcern: "Independent metabolic and endocrine health consultation." });
  await state(cookies.patient, { action: "prescription.submit", consent: true, prescriptionReference: "DEMO-ANJALI-2026", coldChainRequired: true });

  const adminQueue = await state(cookies.admin);
  const review = adminQueue.pharmacistReviews.find((item) => item.patientId === "pt-001" && !item.pharmacistId);
  await state(cookies.admin, { action: "review.assign", reviewId: review.id, pharmacistId: "usr-pharmacist-01" });

  const pharmacistQueue = await state(cookies["clinical-pharmacist"]);
  const assignedReview = pharmacistQueue.pharmacistReviews.find((item) => item.patientId === "pt-001");
  await state(cookies["clinical-pharmacist"], { action: "review.complete", reviewId: assignedReview.id, summary: "Medication history reviewed for this fictional demo. A doctor consultation remains a separate decision." });

  const doctorQueue = await state(cookies.doctor);
  const consultation = doctorQueue.consultations.find((item) => item.patientId === "pt-001" && item.status !== "completed");
  await state(cookies.doctor, { action: "consultation.complete", consultationId: consultation.id, patientSummary: "Your fictional doctor consultation is complete. Review the documented next steps.", referNutrition: true, referFitness: true });

  let nutrition = await state(cookies.nutritionist);
  const nutritionPlan = nutrition.nutritionPlans.find((item) => item.patientId === "pt-001");
  nutrition = await state(cookies.nutritionist, { action: "nutrition.save", planId: nutritionPlan.id, notes: "Fictional balanced meal framework with practical protein, hydration and meal-timing goals." });
  await state(cookies.nutritionist, { action: "nutrition.publish", planId: nutritionPlan.id });
  await state(cookies.nutritionist, { action: "nutrition.followup", planId: nutritionPlan.id, followUp: "Fictional follow-up recorded. Hydration and protein goals reviewed." });

  let fitness = await state(cookies["fitness-trainer"]);
  const fitnessPlan = fitness.fitnessPlans.find((item) => item.patientId === "pt-001");
  fitness = await state(cookies["fitness-trainer"], { action: "fitness.save", planId: fitnessPlan.id, restrictions: ["Follow clinician-provided limits", "Stop for concerning symptoms"] });
  await state(cookies["fitness-trainer"], { action: "fitness.publish", planId: fitnessPlan.id });
  await state(cookies["fitness-trainer"], { action: "fitness.followup", planId: fitnessPlan.id, followUp: "Fictional follow-up recorded. Movement tolerance reviewed." });

  let pharmacy = await state(cookies.pharmacy);
  const request = pharmacy.prescriptionRequests.find((item) => item.patientId === "pt-001");
  pharmacy = await state(cookies.pharmacy, { action: "prescription.verify", requestId: request.id, stock: "available" });
  pharmacy = await state(cookies.pharmacy, { action: "quotation.issue", requestId: request.id, productPrice: 1450 });
  const quote = pharmacy.quotations.find((item) => item.requestId === request.id);
  await state(cookies.patient, { action: "quotation.accept", quotationId: quote.id });
  for (let index = 0; index < 4; index += 1) await state(cookies.pharmacy, { action: "fulfilment.advance", requestId: request.id });
}

const patientSnapshot = await state(cookies.patient);
const adminSnapshot = await state(cookies.admin);
const doctorSnapshot = await state(cookies.doctor);
const pharmacySnapshot = await state(cookies.pharmacy);
const patientReview = patientSnapshot.pharmacistReviews.find((item) => item.patientId === "pt-001");
const patientConsultation = patientSnapshot.consultations.find((item) => item.patientId === "pt-001");
const patientRequest = patientSnapshot.prescriptionRequests.find((item) => item.patientId === "pt-001");
const patientQuote = patientRequest && patientSnapshot.quotations.find((item) => item.requestId === patientRequest.id);

const forbidden = await fetch(`${baseUrl}/api/portal/state`, {
  method: "POST",
  headers: { Cookie: cookies.patient, "Content-Type": "application/json" },
  body: JSON.stringify({ action: "consultation.complete", consultationId: patientConsultation.id, patientSummary: "This patient-role request must be rejected by the server.", referNutrition: false, referFitness: false }),
});
const wrongRoute = await fetch(`${baseUrl}/portal/doctor`, { headers: { Cookie: cookies.patient }, redirect: "manual" });

const report = {
  patient: patientSnapshot.patients[0]?.name,
  patientIsolation: patientSnapshot.patients.length,
  persistedRevision: patientSnapshot.revision,
  consentCount: patientSnapshot.consents.length,
  reviewCompleted: patientReview?.status,
  consultationCompleted: patientConsultation?.status,
  referralsVisible: patientSnapshot.referrals.filter((item) => item.patientId === "pt-001").length,
  nutritionPublished: patientSnapshot.nutritionPlans.find((item) => item.patientId === "pt-001")?.status,
  nutritionFollowUp: Boolean(patientSnapshot.nutritionPlans.find((item) => item.patientId === "pt-001")?.followUp),
  fitnessPublished: patientSnapshot.fitnessPlans.find((item) => item.patientId === "pt-001")?.status,
  fitnessFollowUp: Boolean(patientSnapshot.fitnessPlans.find((item) => item.patientId === "pt-001")?.followUp),
  quoteAccepted: patientQuote?.status,
  fulfilmentDelivered: patientRequest?.fulfillmentStatus,
  adminSeesReviewStatus: adminSnapshot.pharmacistReviews.some((item) => item.id === patientReview?.id && item.status === "completed"),
  adminClinicalNoteRedacted: adminSnapshot.pharmacistReviews.find((item) => item.id === patientReview?.id)?.professionalNote === undefined,
  doctorHasReferralStatus: doctorSnapshot.referrals.filter((item) => item.patientId === "pt-001").length,
  pharmacyHasRequest: pharmacySnapshot.prescriptionRequests.some((item) => item.id === patientRequest?.id),
  unauthorizedMutationStatus: forbidden.status,
  wrongRoleRouteStatus: wrongRoute.status,
  wrongRoleLocation: wrongRoute.headers.get("location"),
};

const failures = [
  report.patient !== "Anjali Nair (Demo)", report.patientIsolation !== 1, report.consentCount < 3,
  report.reviewCompleted !== "completed", report.consultationCompleted !== "completed", report.referralsVisible !== 2,
  report.nutritionPublished !== "revision-due", !report.nutritionFollowUp, report.fitnessPublished !== "published", !report.fitnessFollowUp,
  report.quoteAccepted !== "accepted", report.fulfilmentDelivered !== "delivered", !report.adminSeesReviewStatus,
  !report.adminClinicalNoteRedacted, report.doctorHasReferralStatus !== 2, !report.pharmacyHasRequest,
  report.unauthorizedMutationStatus !== 403, report.wrongRoleRouteStatus !== 307, report.wrongRoleLocation !== "/portal/patient",
];

console.log(JSON.stringify(report, null, 2));
if (failures.some(Boolean)) process.exitCode = 1;
