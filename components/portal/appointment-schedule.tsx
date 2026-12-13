"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import type { IntakeRecord } from "@/lib/intake";
import { ConsultationNote } from "./consultation-note";
import { schedulingNotice, schedulingNoticeVersion, type BookedAssessment, type Schedule, type ScheduleChange } from "@/lib/portal/scheduling";
import styles from "./portal-system.module.css";

const formatTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});
const formatSlot = (startsAt: string) => `${formatTime.format(new Date(startsAt))} IST`;

async function loadSchedule(change?: ScheduleChange, signal?: AbortSignal) {
  const response = await fetch("/api/scheduling", {
    signal,
    ...(change && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change),
    }),
  });
  const result = await response.json() as Schedule | { error: string };
  if (!response.ok || "error" in result) {
    throw new Error("error" in result ? result.error : "The appointment schedule is unavailable.");
  }
  return result;
}

export function AppointmentSchedule({ role, assessments, consultationsOnly = false, focusBookingId, onAssessmentBooked }: {
  role: "patient" | "doctor" | "admin";
  assessments: IntakeRecord[];
  consultationsOnly?: boolean;
  focusBookingId?: string;
  onAssessmentBooked: (assessment: BookedAssessment) => void;
}) {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const requests = useRef(new Map<string, string>());
  const bookableAssessments = assessments.filter(assessment => assessment.intakeApproval !== "pending");

  useEffect(() => {
    const controller = new AbortController();
    void loadSchedule(undefined, controller.signal).then(setSchedule).catch(failure => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "The schedule could not be loaded.");
    });
    return () => controller.abort();
  }, []);

  async function update(change?: ScheduleChange, success?: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const next = await loadSchedule(change);
      setSchedule(next);
      if (change?.action === "book" && next.bookedAssessment) onAssessmentBooked(next.bookedAssessment);
      if (change?.action === "cancel") requests.current.clear();
      if (success) setMessage(success);
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The appointment request failed.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const startsAt = `${new FormData(form).get("start")}:00+05:30`;
    if (await update({ action: "publish", startsAt }, "Availability saved.")) form.reset();
  }

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const assessmentId = data.get("assessment");
    if (data.get("consent") !== "on" || !selectedSlot || typeof assessmentId !== "string" || !assessmentId) return;
    const key = `${selectedSlot}:${assessmentId}`;
    const requestId = requests.current.get(key) ?? crypto.randomUUID();
    requests.current.set(key, requestId);
    if (await update({ action: "book", slotId: selectedSlot, assessmentId, requestId, consent: true, noticeVersion: schedulingNoticeVersion }, "Appointment booked.")) {
      requests.current.delete(key);
      setSelectedSlot("");
      form.reset();
    }
  }

  const bookings = schedule?.bookings.filter(booking => !consultationsOnly || booking.status === "attended") ?? [];
  const hasFocusedBooking = !!focusBookingId && bookings.some(booking => booking.id === focusBookingId);

  useEffect(() => {
    if (!hasFocusedBooking) return;
    const target = document.getElementById(`schedule-booking-${focusBookingId}`);
    target?.focus();
    target?.scrollIntoView({ block: "center" });
  }, [focusBookingId, hasFocusedBooking]);

  return <section className={styles.intakePanel} aria-labelledby="schedule-title">
    <div className={styles.panelHeading}>
      <div><h2 id="schedule-title">{consultationsOnly ? "Consultation notes" : "Consultation scheduling"}</h2>
        <p>{consultationsOnly ? "Draft or open signed notes for your attended appointments." : "Development appointments are 30 minutes. All times are shown in IST."}</p></div>
      <button className="button secondary" type="button" disabled={busy || (!schedule && !error)} onClick={() => void update()}>
        {consultationsOnly ? "Refresh consultations" : "Refresh schedule"}
      </button>
    </div>
    {error && <p role="alert" className={styles.authError}>{error}</p>}
    {message && <p role="status">{message}</p>}
    {!schedule && !error && <p role="status">Loading appointments…</p>}
    {schedule && <>
      {role === "doctor" && !consultationsOnly && <>
        <form className={styles.intakeActions} onSubmit={publish}>
          <label>Slot start (IST) <input type="datetime-local" name="start" step={1800} required /></label>
          <button disabled={busy}>Publish availability</button>
        </form>
        <h3>Your upcoming slots</h3>
        {!schedule.slots.length && <p>No upcoming slots published.</p>}
        {schedule.slots.map(slot => <article className={styles.intakeRecord} key={slot.id}>
          <p>{formatSlot(slot.startsAt)} · {slot.status}</p>
          {slot.status === "available" && <button className="button secondary" type="button" disabled={busy}
            onClick={() => void update({ action: "withdraw", slotId: slot.id }, "Availability withdrawn.")}>Withdraw slot</button>}
        </article>)}
      </>}
      {role === "patient" && <>
        <h3>Available appointments</h3>
        {!assessments.length ? <p><Link href="/assessment">Submit an assessment</Link> before booking.</p>
          : !bookableAssessments.length ? <p>Your assessment is waiting for Admin approval. Refresh this page after approval to book.</p>
          : schedule.slots.length ? <form className={styles.intakeActions} onSubmit={book}>
          <label>Assessment <select name="assessment" required defaultValue={bookableAssessments.length === 1 ? bookableAssessments[0].id : ""}>
            <option value="">Choose a submitted assessment</option>
            {bookableAssessments.map(assessment => <option key={assessment.id} value={assessment.id}>
              {formatSlot(assessment.submittedAt)} · {assessment.id.slice(0, 8)}
            </option>)}
          </select></label>
          <label>Choose a consultation time <select required value={selectedSlot} onChange={event => setSelectedSlot(event.target.value)}>
            <option value="">Choose a time</option>
            {schedule.slots.map(slot => <option key={slot.id} value={slot.id}>{formatSlot(slot.startsAt)} · {slot.doctorName}</option>)}
          </select></label>
          <label className={styles.intakeConsent}><input type="checkbox" name="consent" required /> {schedulingNotice}</label>
          <button disabled={busy}>Book appointment</button>
        </form> : <p>No consultation times are currently available.</p>}
      </>}
      <h3>{consultationsOnly ? "Attended appointments" : role === "patient" ? "Your bookings" : "Bookings"}</h3>
      {focusBookingId && !hasFocusedBooking && <p>This appointment is outside the current list.</p>}
      {!bookings.length && <p>{consultationsOnly ? "No attended appointments." : "No appointments booked."}</p>}
      {bookings.map(booking => {
        const start = new Date(booking.startsAt).getTime();
        const now = new Date(schedule.asOf).getTime();
        return <article className={styles.intakeRecord} key={booking.id} id={`schedule-booking-${booking.id}`} tabIndex={-1}>
          <h4>{role === "patient" ? booking.doctorName : booking.patientName}</h4>
          <p>{formatSlot(booking.startsAt)} · {booking.status}</p>
          {role === "admin" && <p><b>Consulting doctor</b> · {booking.doctorName}</p>}
          {role === "admin" && booking.assessmentReviewerName && <p><b>Assessment reviewer</b> · {booking.assessmentReviewerName}</p>}
          <small>Assessment reference {booking.assessmentId.slice(0, 8)}</small>
          {booking.status === "attended" && role !== "admin" && <ConsultationNote bookingId={booking.id} doctor={role === "doctor"}/>}
          {booking.status === "booked" && start > now && <button className="button secondary" type="button" disabled={busy}
            onClick={() => void update({ action: "cancel", bookingId: booking.id }, "Appointment cancelled.")}>Cancel appointment</button>}
          {role === "doctor" && booking.status === "booked" && start + 30 * 60000 <= now && <div className="button-row">
            <button className="button secondary" type="button" disabled={busy}
              onClick={() => void update({ action: "attended", bookingId: booking.id }, "Attendance recorded.")}>Mark attended</button>
            <button className="button secondary" type="button" disabled={busy}
              onClick={() => void update({ action: "no-show", bookingId: booking.id }, "No-show recorded.")}>Mark no-show</button>
          </div>}
        </article>;
      })}
    </>}
  </section>;
}
