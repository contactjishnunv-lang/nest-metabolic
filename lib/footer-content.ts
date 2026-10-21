export type FooterPage = {
  eyebrow: string;
  title: string;
  description: string;
  notice?: string;
  sections: { title: string; body: string }[];
  action?: { label: string; href: string };
};

export const footerPages: Record<string, FooterPage> = {
  about: {
    eyebrow: "About Nest",
    title: "Metabolic care built around understanding.",
    description: "Nest Metabolic is a clinician-guided care concept designed to make metabolic health feel clearer, calmer and more connected.",
    sections: [
      { title: "Our purpose", body: "We bring assessment, clinical review, diagnostics, nutrition and ongoing support into one considered care pathway." },
      { title: "How we think", body: "Good care starts with context. We prioritise individual history, appropriate screening and shared decisions over one-size-fits-all promises." },
      { title: "What we are building", body: "A protected digital experience that helps people understand their options and stay connected to their care team over time." },
    ], action: { label: "See how Nest works", href: "/how-it-works" },
  },
  careers: {
    eyebrow: "Careers", title: "Help build a more human standard of metabolic care.",
    description: "We are interested in thoughtful people across clinical care, nutrition, operations, product and technology.",
    notice: "Nest Metabolic is currently a development preview. Open roles and verified application details will be published here when available.",
    sections: [
      { title: "Clinical quality", body: "Create pathways that keep evidence, safety and patient context at the centre of every decision." },
      { title: "Calm technology", body: "Design tools that reduce friction without making care feel automated or impersonal." },
      { title: "Meaningful operations", body: "Connect consultations, diagnostics, nutrition and care logistics into a dependable experience." },
    ],
  },
  contact: {
    eyebrow: "Contact", title: "Start with the right conversation.",
    description: "Choose the path that best matches what you need. Medical emergencies must always go to local emergency services.",
    notice: "Verified phone, email and registered-office details are pending before launch. Please do not use this preview for urgent or clinical communication.",
    sections: [
      { title: "Interested in care?", body: "Review the standalone initial consultation, then begin preliminary screening when you are ready." },
      { title: "Existing care questions", body: "Secure support channels will be available inside the patient portal for enrolled members." },
      { title: "Business enquiries", body: "Partnership and media contact details will be added after organisational verification." },
    ], action: { label: "View initial consultation", href: "/initial-consultation" },
  },
  nutrition: {
    eyebrow: "Nutrition", title: "Practical nutrition support for real life.",
    description: "Nutrition support should work with your health context, preferences, routines and treatment plan—not against them.",
    sections: [
      { title: "Personal context", body: "Recommendations can account for food preferences, culture, access, schedule and relevant clinical considerations." },
      { title: "Sustainable patterns", body: "The focus is on repeatable habits, adequate nourishment and realistic progress rather than rigid rules." },
      { title: "Connected care", body: "Where appropriate, nutrition support can sit alongside clinician review, diagnostics and symptom monitoring." },
    ], action: { label: "Explore the care pathway", href: "/how-it-works" },
  },
  diagnostics: {
    eyebrow: "Diagnostics", title: "Useful context, without unnecessary testing.",
    description: "Bring existing reports if you have them, or continue without reports. A clinician decides whether any additional investigation is appropriate.",
    notice: "There is no universal compulsory test panel. This preview does not accept real reports, order tests or connect to a laboratory.",
    sections: [
      { title: "Existing reports are welcome", body: "Reports from any suitable qualified laboratory may be considered. Older reports are not automatically rejected; the doctor decides whether they remain clinically useful." },
      { title: "No reports is a valid starting point", body: "You can continue to the initial assessment without laboratory reports. The doctor may decide that no tests, selected tests, outside records or another care setting is appropriate." },
      { title: "Clinician-directed investigations", body: "Only appropriately authorized practitioners should request specific investigations, explain why they are needed and define preparation and review." },
      { title: "Your laboratory choice", body: "Use your own suitable laboratory. A future partner option will appear only after a contracted integration, verified pricing and approved booking process exist." },
      { title: "Limited results review", body: "Where clinically appropriate, one review of tests requested at the initial consultation is represented within the proposed ₹999 service. A further full consultation may still be needed." },
      { title: "Protected handling", body: "Real reports require authenticated access, consent, secure storage, role permissions, retention rules and audit logs. No medical file is accepted by this demonstration." },
    ], action: { label: "Preview the assessment journey", href: "/post-consultation" },
  },
  faq: {
    eyebrow: "Frequently asked questions", title: "Clear answers before you begin.",
    description: "A quick guide to the questions people commonly ask about assessment, care and treatment at Nest.",
    sections: [
      { title: "Does an assessment guarantee treatment?", body: "No. The assessment gathers context for clinical review; it does not guarantee a diagnosis, prescription or a particular treatment." },
      { title: "Is GLP-1 treatment right for everyone?", body: "No. Suitability depends on individual clinical factors, potential benefits, risks, contraindications and available alternatives." },
      { title: "What does ongoing care include?", body: "A care pathway may include review, monitoring, diagnostics, nutrition support and logistics depending on individual need and availability." },
      { title: "What should I do in an emergency?", body: "Seek urgent help through your local emergency services. This website and its forms are not emergency services." },
      { title: "How is pricing determined?", body: "Costs vary with the care, investigations, medicine and services recommended. Illustrative estimates are not final quotes." },
      { title: "How will my information be used?", body: "The final privacy notice will describe verified practices and safeguards before launch." },
    ], action: { label: "View initial consultation", href: "/initial-consultation" },
  },
  resources: {
    eyebrow: "Resources", title: "A clearer way to learn about metabolic health.",
    description: "Explore foundational information about metabolic systems, GLP-1 care and the principles behind safe, clinician-guided support.",
    sections: [
      { title: "Metabolic science", body: "Learn how interconnected signals, organs, sleep, stress, nutrition and activity can shape metabolic health." },
      { title: "GLP-1 care", body: "Understand what GLP-1 pathways do and why prescribing, gradual titration and monitoring require clinical oversight." },
      { title: "Safety essentials", body: "Review the role of screening, escalation, follow-up and responsible medicine handling." },
    ], action: { label: "Explore the science", href: "/science" },
  },
  privacy: {
    eyebrow: "Legal", title: "Privacy notice.",
    description: "This preview explains the privacy principles intended for Nest Metabolic. A final notice with verified legal-entity and processing details will replace it before launch.",
    notice: "Development preview — not the final legal privacy notice. Last reviewed 8 October 2026.",
    sections: [
      { title: "Information you provide", body: "This may include account details, assessment responses, health information and messages you choose to submit." },
      { title: "How information may be used", body: "Information may be used to provide requested services, support clinical workflows, operate the platform, protect safety and meet applicable obligations." },
      { title: "Sharing and processors", body: "Relevant information may need to be shared with authorised care providers and vetted service providers, subject to appropriate safeguards." },
      { title: "Retention and security", body: "Retention periods and controls should reflect the sensitivity of the data, applicable requirements and its purpose." },
      { title: "Your choices", body: "The final notice will explain applicable access, correction, deletion, consent and grievance rights." },
      { title: "Contact", body: "Verified privacy and grievance contact details will be published before the service accepts real patient information." },
    ],
  },
  terms: {
    eyebrow: "Legal", title: "Terms of use.",
    description: "These preview terms describe the intended boundaries of this website. Final terms will identify the operating entity and applicable contractual details before launch.",
    notice: "Development preview — no clinical service or purchase contract is created through this prototype. Last reviewed 8 October 2026.",
    sections: [
      { title: "Informational use", body: "General website content is educational and does not replace personalised advice, diagnosis or emergency care." },
      { title: "Clinical decisions", body: "Treatment suitability, prescriptions and changes to treatment require review by an appropriately qualified professional." },
      { title: "Accurate information", body: "Users should provide complete and accurate information where requested, especially when it may affect clinical review." },
      { title: "Availability", body: "Features, services, eligibility and geographic availability may change as the service develops." },
      { title: "Acceptable use", body: "Users must not misuse the platform, interfere with its operation, impersonate others or attempt unauthorised access." },
      { title: "Final contractual terms", body: "Payment, cancellation, liability, governing law and dispute terms will be confirmed in the production version." },
    ],
  },
  "medical-disclaimer": {
    eyebrow: "Legal", title: "Medical disclaimer.",
    description: "Website content can support understanding, but it cannot assess your individual condition or replace a consultation with a qualified professional.",
    notice: "If you believe you may have a medical emergency, contact local emergency services immediately.",
    sections: [
      { title: "Not individual advice", body: "Articles, illustrations, estimates and automated outputs are general information and are not a diagnosis or treatment recommendation." },
      { title: "No guaranteed outcome", body: "Health outcomes vary. No treatment, medicine, programme or rate of progress can be guaranteed." },
      { title: "Prescription treatment", body: "Prescription medicines may be considered only after an appropriate assessment by a qualified prescriber." },
      { title: "Do not delay care", body: "Do not ignore symptoms, stop prescribed treatment or delay seeking professional help because of information on this website." },
    ], action: { label: "Review safety information", href: "/safety" },
  },
  "telemedicine-policy": {
    eyebrow: "Legal", title: "Telemedicine policy.",
    description: "Remote care can improve access, but it must be used only when a clinician considers it appropriate for the situation.",
    notice: "Final clinician credentials, procedures, consent language and jurisdiction-specific requirements are pending verification before launch.",
    sections: [
      { title: "Identity and consent", body: "A teleconsultation may require identity verification, informed consent and accurate contact and health information." },
      { title: "Clinical limitations", body: "Remote review cannot replace every physical examination, investigation or in-person service. Referral may be recommended." },
      { title: "Prescribing", body: "Any prescription must follow applicable professional standards, clinical judgement and restrictions on remote prescribing." },
      { title: "Technology and privacy", body: "Users should join consultations from a private setting with a reliable connection and avoid recording without permission." },
      { title: "Emergencies", body: "Telemedicine and portal messages are not emergency services. Urgent symptoms require immediate local care." },
    ],
  },
  "refund-policy": {
    eyebrow: "Legal", title: "Cancellation and refund policy.",
    description: "Clear cancellation and refund rules should reflect the type of service, when work begins and whether third-party costs have already been incurred.",
    notice: "Development preview — final timelines, eligibility rules and payment-provider processes will be published before paid services begin.",
    sections: [
      { title: "Before a service begins", body: "Eligible cancellations may be refundable when requested within the stated window and before clinical or operational work has started." },
      { title: "Completed services", body: "Consultations, assessments and other services already delivered are generally not expected to be refundable." },
      { title: "Diagnostics and medicines", body: "Third-party laboratory, pharmacy, delivery or personalised-product costs may have separate cancellation restrictions." },
      { title: "Processing", body: "Approved refunds would ordinarily return to the original payment method, subject to payment-provider processing times." },
      { title: "How to request review", body: "The production policy will provide a verified support channel and list the information needed to review a request." },
    ],
  },
  "grievance-contact": {
    eyebrow: "Legal", title: "Grievance contact.",
    description: "We intend to provide a clear route for concerns about privacy, service quality, accessibility, billing and platform conduct.",
    notice: "Verified grievance-officer name, postal address, email, telephone number and response timelines are pending organisational verification.",
    sections: [
      { title: "What to include", body: "Describe the issue, relevant dates, the outcome you are seeking and any reference number. Avoid sending unnecessary sensitive information." },
      { title: "What happens next", body: "The production process will acknowledge complaints, assess them fairly, request clarification where needed and communicate an outcome." },
      { title: "Clinical emergencies", body: "A grievance channel cannot provide emergency help or urgent clinical advice. Contact local emergency services when immediate care is needed." },
    ],
  },
};
