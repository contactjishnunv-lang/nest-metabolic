import { CARE_PLAN_SUPPORT } from "./care-plans";

export type PatientProfileId = "consultation" | "start" | "progress" | "prescription";

export type PatientProfile = {
  id: PatientProfileId;
  shortLabel: string;
  label: string;
  plan: string;
  status: string;
  summary: string;
  credit: string;
  creditNote: string;
  nextAppointment: { day: string; month: string; time: string; title: string; clinician: string } | null;
  metrics: { value: string; label: string; note: string }[];
  chartLabel: string;
  chart: { label: string; value: number }[];
  services: { title: string; detail: string; state: string }[];
  tasks: { title: string; due: string; state: "ready" | "pending" | "complete" }[];
  prescription?: {
    product: string;
    pharmacy: string;
    authorization: string;
    quote: string;
    fulfillment: string;
  };
};

export const patientProfiles: Record<PatientProfileId, PatientProfile> = {
  consultation: {
    id: "consultation", shortLabel: "Consultation", label: "Initial consultation only",
    plan: "Initial Metabolic Assessment", status: "Assessment episode open",
    summary: "Your appointment is complete. Fictional laboratory results are awaiting the treating doctor's review.",
    credit: "Not approved", creditNote: "No membership credit is assumed for the ₹499 consultation",
    nextAppointment: null,
    metrics: [
      { value: "Complete", label: "Appointment", note: "Sample record" },
      { value: "Pending", label: "Results review", note: "Fictional state" },
      { value: "0", label: "Active plans", note: "No membership" },
      { value: "Open", label: "Assessment episode", note: "Clinical review pending" },
    ],
    chartLabel: "No progress entries yet",
    chart: [],
    services: [
      { title: "Initial assessment", detail: "Appointment completed", state: "Episode open" },
      { title: "Investigations", detail: "Clinician-issued fictional request", state: "Patient arranging" },
      { title: "Lab reports", detail: "Two fictional records", state: "Review pending" },
      { title: "ObeNext Start", detail: `Optional one-month program · ${CARE_PLAN_SUPPORT}`, state: "Explore" },
      { title: "ObeNext Progress", detail: `Optional three-month program · ${CARE_PLAN_SUPPORT}`, state: "Explore" },
    ],
    tasks: [
      { title: "Wait for clinician results review", due: "No promised timeframe in demo", state: "pending" },
      { title: "Review secure follow-up when available", due: "After clinical review", state: "ready" },
    ],
  },
  start: {
    id: "start", shortLabel: "ObeNext Start", label: "ObeNext Start patient",
    plan: "ObeNext Start", status: "One-month program active",
    summary: `Your care team has mapped the first month of coordinated support. Your plan includes ${CARE_PLAN_SUPPORT}.`,
    credit: "Not applied", creditNote: "Membership shown at full price; legacy credit policy is unresolved",
    nextAppointment: { day: "18", month: "OCT", time: "10:30 AM", title: "Dietitian consultation", clinician: "Care team demo" },
    metrics: [
      { value: "1 of 1", label: "Doctor consultation", note: "Included and counted" },
      { value: "1", label: "Dietitian session", note: "Scheduled" },
      { value: "2", label: "Fitness sessions", note: "One booked" },
      { value: "4", label: "Clinical pharmacist follow-ups", note: "Across the program" },
    ],
    chartLabel: "Self-reported energy, sample entries",
    chart: [{ label: "Week 1", value: 2 }, { label: "Week 2", value: 3 }, { label: "Week 3", value: 3 }, { label: "Week 4", value: 4 }],
    services: [
      { title: "Dietitian", detail: "18 Oct at 10:30 AM", state: "Booked" },
      { title: "Fitness", detail: "Session 1 of 2", state: "Plan ready" },
      { title: "Clinical pharmacist", detail: "Follow-up 1 of 4", state: "Due Friday" },
      { title: "Welcome kit", detail: "Preparation in progress", state: "Processing" },
    ],
    tasks: [
      { title: "Complete food preferences", due: "Before 18 Oct", state: "ready" },
      { title: "Record weekly check-in", due: "Friday", state: "pending" },
      { title: "Review fitness readiness form", due: "Completed", state: "complete" },
    ],
  },
  progress: {
    id: "progress", shortLabel: "ObeNext Progress", label: "ObeNext Progress patient",
    plan: "ObeNext Progress", status: "Three-month program active",
    summary: `Your twelve-week care timeline is active with coordinated reviews. Your plan includes ${CARE_PLAN_SUPPORT}.`,
    credit: "Not applied", creditNote: "Membership shown at full price; consultations follow the active plan allowance",
    nextAppointment: { day: "21", month: "OCT", time: "4:00 PM", title: "Doctor consultation", clinician: "Care team demo" },
    metrics: [
      { value: "2", label: "Doctor consultations", note: "Remaining" },
      { value: "2", label: "Dietitian sessions", note: "One scheduled" },
      { value: "6", label: "Fitness sessions", note: "Two completed" },
      { value: "12", label: "Clinical pharmacist follow-ups", note: "Across three months" },
    ],
    chartLabel: "Self-reported energy, sample entries",
    chart: [{ label: "W1", value: 2 }, { label: "W2", value: 3 }, { label: "W3", value: 3 }, { label: "W4", value: 4 }, { label: "W5", value: 3 }, { label: "W6", value: 4 }],
    services: [
      { title: "Doctor review", detail: "21 Oct at 4:00 PM", state: "Booked" },
      { title: "Dietitian", detail: "Session 1 of 2", state: "Upcoming" },
      { title: "Fitness", detail: "Session 3 of 6", state: "Tomorrow" },
      { title: "Clinical pharmacist", detail: "Follow-up 4 of 12", state: "On track" },
    ],
    tasks: [
      { title: "Complete symptom check-in", due: "Today", state: "ready" },
      { title: "Upload requested diagnostic result", due: "Before 21 Oct", state: "pending" },
      { title: "Review week six care note", due: "Completed", state: "complete" },
    ],
  },
  prescription: {
    id: "prescription", shortLabel: "Prescription", label: "Prescription assistance only",
    plan: "Prescription assistance", status: "Independent pharmacy review",
    summary: "Track a permitted request without an ObeNext membership or initial consultation.",
    credit: "Not required", creditNote: "No membership or ₹499 consultation requirement",
    nextAppointment: { day: "19", month: "OCT", time: "11:45 AM", title: "Clinical pharmacist follow-up", clinician: "Independent pharmacy demo" },
    metrics: [
      { value: "Submitted", label: "Request", note: "DEMO-RX-1042" },
      { value: "Pending", label: "Pharmacy review", note: "Independent check" },
      { value: "Not issued", label: "Final quote", note: "Awaiting approval" },
    ],
    chartLabel: "Prescription request timeline",
    chart: [],
    services: [
      { title: "Request submitted", detail: "Exact product preference recorded", state: "Complete" },
      { title: "Pharmacy verification", detail: "Independent review", state: "In review" },
      { title: "Prescriber authorization", detail: "Only where required", state: "Pending" },
      { title: "Payment handoff", detail: "Hosted by the pharmacy", state: "Locked" },
    ],
    tasks: [
      { title: "Wait for pharmacy verification", due: "No action needed", state: "pending" },
      { title: "Review final pharmacy quote", due: "When approved", state: "ready" },
    ],
    prescription: {
      product: "Exact prescribed product requested",
      pharmacy: "Verification in progress",
      authorization: "Pending only if required",
      quote: "Not available",
      fulfillment: "Not started",
    },
  },
};

export const demoCalendar = [
  { day: 18, kind: "dietitian" },
  { day: 19, kind: "pharmacy" },
  { day: 21, kind: "doctor" },
  { day: 24, kind: "fitness" },
] as const;
