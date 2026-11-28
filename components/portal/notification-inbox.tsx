"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import type { Inbox, Notification, NotificationChange } from "@/lib/portal/notifications";
import styles from "./portal-system.module.css";

const titles: Record<Notification["kind"], string> = {
  "appointment-booked": "Appointment booked",
  "appointment-cancelled": "Appointment cancelled",
  "consultation-summary": "Consultation summary available",
  "lab-report-submitted": "Lab report submitted for review",
  "lab-review-published": "Lab result review available",
};
const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

async function fetchInbox(change?: NotificationChange, signal?: AbortSignal) {
  const response = await fetch("/api/notifications", {
    signal,
    ...(change && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) }),
  });
  const data = await response.json() as Inbox | { error: string };
  if (!response.ok || "error" in data) {
    throw new Error("error" in data ? data.error : "Notifications are unavailable.");
  }
  return data;
}

export function NotificationInbox({ onOpen }: { onOpen: (item: Notification) => void }) {
  const [open, setOpen] = useState(false);
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const bell = useRef<HTMLButtonElement>(null);
  const writeVersion = useRef(0);
  const writing = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let loading = false;
    async function refresh() {
      if (loading || writing.current || document.visibilityState === "hidden") return;
      loading = true;
      const version = writeVersion.current;
      try {
        const result = await fetchInbox(undefined, controller.signal);
        if (!controller.signal.aborted && version === writeVersion.current) {
          setInbox(result);
          setError("");
        }
      } catch (failure) {
        if (!controller.signal.aborted && version === writeVersion.current) {
          setError(failure instanceof Error ? failure.message : "Notifications are unavailable.");
        }
      } finally {
        loading = false;
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 45000);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, [refreshVersion]);

  async function markRead(change: NotificationChange) {
    if (writing.current) return false;
    writing.current = true;
    writeVersion.current += 1;
    setBusy(true);
    setError("");
    try {
      setInbox(await fetchInbox(change));
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The notification could not be updated.");
      return false;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  async function openItem(item: Notification) {
    if (!item.readAt && !await markRead({ action: "read", id: item.id })) return;
    setOpen(false);
    onOpen(item);
  }

  const unread = inbox?.unreadCount ?? 0;
  return <div className={styles.notificationInbox} onKeyDown={event => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      bell.current?.focus();
    }
  }}>
    <button ref={bell} className={styles.notificationBell} type="button" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      aria-expanded={open} aria-controls="portal-notifications" onClick={() => {
        if (!open) setRefreshVersion(version => version + 1);
        setOpen(!open);
      }}>
      <Bell aria-hidden="true" />
      {unread > 0 && <span aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
    </button>
    <section className={styles.notificationPanel} id="portal-notifications" aria-label="Notifications" hidden={!open}>
      <div className={styles.notificationPanelHeading}>
        <h2>Notifications</h2>
        {unread > 0 && <button type="button" disabled={busy} onClick={() => void markRead({ action: "read-all" })}>Mark all as read</button>}
      </div>
      {error && <p role="alert">{error} <button type="button" disabled={busy} onClick={() => setRefreshVersion(version => version + 1)}>Retry</button></p>}
      {!inbox && !error && <p role="status">Loading notifications…</p>}
      {inbox?.notifications.length === 0 && <p>No notifications yet.</p>}
      {!!inbox?.notifications.length && <ul className={styles.notificationList}>
        {inbox.notifications.map(item => <li key={item.id}>
          <button type="button" disabled={busy} onClick={() => void openItem(item)}>
            <strong>{titles[item.kind]}</strong>
            <small>{formatDate.format(new Date(item.createdAt))} IST{item.readAt ? "" : " · Unread"}</small>
          </button>
        </li>)}
      </ul>}
    </section>
  </div>;
}
