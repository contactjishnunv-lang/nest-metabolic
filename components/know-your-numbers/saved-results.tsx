"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, LineChart, LockKeyhole, Trash2 } from "lucide-react";
import { calculateKyn, type KynInput } from "@/lib/know-your-numbers/calculate";
import { KYN_CONFIG } from "@/lib/know-your-numbers/thresholds";
import { KYN_COPY as T } from "@/lib/know-your-numbers/copy.en";
import {
  KYN_SAVE_NOTICE_VERSION,
  todayInIndia,
  toKynInput,
  type KynResultsChange,
  type SavedKynResponse,
  type SavedKynResult,
} from "@/lib/know-your-numbers/saved";
import styles from "./kyn.module.css";

const ENDPOINT = "/api/know-your-numbers/results";
const CHANGED_EVENT = "obenext:kyn-saved-changed";

type State =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "error"; message: string }
  | { status: "ready"; data: SavedKynResponse };

async function request(change?: KynResultsChange): Promise<{ status: number; body: unknown }> {
  const response = await fetch(ENDPOINT, change
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change), credentials: "same-origin" }
    : { method: "GET", credentials: "same-origin", cache: "no-store" });
  let body: unknown = null;
  try { body = await response.json(); } catch { /* empty body */ }
  return { status: response.status, body };
}

const errorText = (body: unknown) =>
  body && typeof body === "object" && "error" in body && typeof (body as { error: unknown }).error === "string"
    ? (body as { error: string }).error
    : T.save.unavailable;

/** Shared state for saved results; every mounted copy refreshes when one of them changes data. */
function useSavedResults() {
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(async () => {
    try {
      const { status, body } = await request();
      if (status === 401 || (body && typeof body === "object" && (body as { signedIn?: boolean }).signedIn === false)) setState({ status: "signedOut" });
      else if (status >= 400) setState({ status: "error", message: errorText(body) });
      else setState({ status: "ready", data: body as SavedKynResponse });
    } catch {
      setState({ status: "error", message: T.save.unavailable });
    }
  }, []);

  useEffect(() => {
    void load();
    const onChange = () => void load();
    window.addEventListener(CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CHANGED_EVENT, onChange);
  }, [load]);

  const mutate = useCallback(async (change: KynResultsChange) => {
    const { status, body } = await request(change);
    if (status === 401) {
      setState({ status: "signedOut" });
      throw new Error(T.save.signedOut);
    }
    if (status >= 400) throw new Error(errorText(body));
    setState({ status: "ready", data: body as SavedKynResponse });
    window.dispatchEvent(new Event(CHANGED_EVENT));
    return body as SavedKynResponse;
  }, []);

  return { state, mutate };
}

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function SignInPrompt({ text }: { text: string }) {
  return (
    <div className={styles.saveSignedOut}>
      <LockKeyhole size={16} aria-hidden="true" />
      <p>{text}</p>
      <div className={styles.saveLinks}>
        <Link className={styles.cta} href="/login?next=%2Fknow-your-numbers">{T.save.signIn} <ArrowRight size={14} aria-hidden="true" /></Link>
        <Link className={styles.linkButton} href="/signup?next=%2Fknow-your-numbers">{T.save.createAccount}</Link>
      </div>
    </div>
  );
}

function PrivacyNotice() {
  return (
    <div className={styles.notice}>
      <b>{T.save.noticeTitle}</b>
      <ul>{T.save.notice.map((line) => <li key={line}>{line}</li>)}</ul>
      <Link href="/privacy" className={styles.guidePageLink}>{T.save.privacyLink}</Link>
    </div>
  );
}

/** "Save and track" card shown under adult results. */
export function SaveResultsCard({ input, variant }: { input: KynInput; variant: "panel" | "page" }) {
  const { state, mutate } = useSavedResults();
  const [date, setDate] = useState(todayInIndia);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const today = todayInIndia();

  const save = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await mutate({
        action: "save",
        entry: {
          assessedOn: date,
          age: Math.round(input.age as number),
          sex: input.sex as "male" | "female",
          heightCm: input.heightCm as number,
          weightKg: input.weightKg as number,
          goalKg: input.goalKg ?? null,
          waistCm: input.waistCm ?? null,
          hipCm: input.hipCm ?? null,
          neckCm: input.neckCm ?? null,
          pregnant: Boolean(input.pregnant),
          thresholdsVersion: KYN_CONFIG.version,
          consentVersion: KYN_SAVE_NOTICE_VERSION,
        },
      });
      setMessage({ kind: "ok", text: T.save.saved(formatDate(date)) });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : T.save.unavailable });
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className={`${styles.card} ${styles.saveCard}`} aria-labelledby={`kyn-${variant}-save`}>
      <h3 id={`kyn-${variant}-save`}>{T.save.title}</h3>
      <p className={styles.explain}>{T.save.intro}</p>
      {state.status === "loading" ? <p className={styles.explain}>{T.save.loading}</p> : null}
      {state.status === "error" ? <p className={styles.softWarning}>{state.message}</p> : null}
      {state.status === "signedOut" ? <SignInPrompt text={T.save.signedOut} /> : null}
      {state.status === "ready" ? (
        <>
          <PrivacyNotice />
          <div className={styles.saveRow}>
            <label className={styles.field}>
              <span className={styles.labelLike}>{T.save.dateLabel}</span>
              <span className={styles.inputWrap}>
                <input type="date" value={date} max={today} min="2000-01-01" onChange={(e) => setDate(e.target.value)} />
              </span>
            </label>
          </div>
          <label className={styles.consent}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{T.save.consentLabel}</span>
          </label>
          <button type="button" className={styles.printButton} disabled={!consent || busy || !date || date > today} onClick={save}>
            {busy ? T.save.saving : T.save.save}
          </button>
          {message ? (
            <p role="status" className={message.kind === "ok" ? styles.saveOk : styles.softWarning}>
              {message.kind === "ok" ? <Check size={14} aria-hidden="true" /> : null} {message.text}
            </p>
          ) : null}
          {state.data.results.length > 0 || message?.kind === "ok" ? (
            variant === "panel" ? (
              <Link className={styles.guidePageLink} href="/know-your-numbers#saved-results"><LineChart size={14} aria-hidden="true" /> {T.save.viewTrend}</Link>
            ) : (
              <a className={styles.guidePageLink} href="#saved-results"><LineChart size={14} aria-hidden="true" /> {T.save.viewTrend}</a>
            )
          ) : null}
        </>
      ) : null}
    </article>
  );
}

type MetricKey = "weightKg" | "bmi" | "waistCm" | "whtr";

type Row = {
  entry: SavedKynResult;
  bmi: number | null;
  asianLabel: string | null;
  whr: number | null;
  whtr: number | null;
};

function rowsFrom(results: SavedKynResult[]): Row[] {
  return results.map((entry) => {
    const result = calculateKyn(toKynInput(entry), KYN_CONFIG);
    if (result.state !== "ready") return { entry, bmi: null, asianLabel: null, whr: null, whtr: null };
    return {
      entry,
      bmi: result.bmi.value,
      asianLabel: result.bmi.asianIndian.band?.label ?? null,
      whr: result.whr?.value ?? null,
      whtr: result.whtr?.value ?? null,
    };
  });
}

function TrendChart({ rows, metric }: { rows: Row[]; metric: MetricKey }) {
  const points = rows
    .map((row) => {
      const value = metric === "bmi" ? row.bmi : metric === "whtr" ? row.whtr : row.entry[metric] === null ? null : Number(row.entry[metric]);
      return value === null ? null : { date: row.entry.assessedOn, value };
    })
    .filter((p): p is { date: string; value: number } => p !== null);

  const latestSex = rows.at(-1)?.entry.sex ?? "female";
  const refs: { value: number; label: string }[] =
    metric === "bmi" ? [{ value: 23, label: "Asian Indian overweight 23" }, { value: 25, label: "Asian Indian obese 25" }]
      : metric === "waistCm" ? [{ value: KYN_CONFIG.waist.cutoffCm[latestSex], label: `Cut-off ${KYN_CONFIG.waist.cutoffCm[latestSex]} cm` }]
        : metric === "whtr" ? [{ value: 0.5, label: "0.50 increased risk" }]
          : [];
  const decimals = metric === "whtr" ? 2 : 1;

  if (points.length === 0) return <p className={styles.placeholder}>{T.trend.noData}</p>;

  const W = 640, H = 220, padL = 44, padR = 16, padT = 16, padB = 34;
  const values = [...points.map((p) => p.value), ...refs.map((r) => r.value)];
  let lo = Math.min(...values), hi = Math.max(...values);
  const pad = (hi - lo || Math.max(1, hi * 0.05)) * 0.15;
  lo -= pad; hi += pad;
  const times = points.map((p) => new Date(`${p.date}T00:00:00`).getTime());
  const t0 = Math.min(...times), t1 = Math.max(...times);
  const x = (t: number) => (t1 === t0 ? padL + (W - padL - padR) / 2 : padL + ((t - t0) / (t1 - t0)) * (W - padL - padR));
  const y = (v: number) => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);
  const path = points.map((p, i) => `${i ? "L" : "M"} ${x(times[i]).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ");
  const label = T.trend.metrics[metric];
  const summary = `${label} trend: ${points.map((p) => `${formatDate(p.date)} ${p.value.toFixed(decimals)}`).join(", ")}.`;

  return (
    <figure className={styles.trendFigure}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className={styles.trendSvg}>
        {[lo + (hi - lo) * 0.25, lo + (hi - lo) * 0.5, lo + (hi - lo) * 0.75].map((v) => (
          <g key={v}>
            <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} stroke="#e2ebdd" />
            <text x={padL - 6} y={y(v) + 3} textAnchor="end" fontSize="10" fill="#566b5b">{v.toFixed(decimals)}</text>
          </g>
        ))}
        {refs.map((r) => (
          <g key={r.label}>
            <line x1={padL} x2={W - padR} y1={y(r.value)} y2={y(r.value)} stroke="#e47838" strokeDasharray="5 4" />
            <text x={W - padR} y={y(r.value) - 4} textAnchor="end" fontSize="10" fill="#a5441a">{r.label}</text>
          </g>
        ))}
        <path d={path} fill="none" stroke="#1f4a2c" strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={p.date}>
            <circle cx={x(times[i])} cy={y(p.value)} r="5" fill="#c6e46f" stroke="#1f4a2c" strokeWidth="2" />
            <text x={x(times[i])} y={y(p.value) - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#13261a">{p.value.toFixed(decimals)}</text>
            <text x={x(times[i])} y={H - 12} textAnchor="middle" fontSize="10" fill="#566b5b">{formatDate(p.date)}</text>
          </g>
        ))}
      </svg>
      {points.length === 1 ? <figcaption className={styles.explain}>{T.trend.single}</figcaption> : null}
    </figure>
  );
}

/** Trend view, table and delete controls (on the /know-your-numbers page). */
export function SavedResultsView() {
  const { state, mutate } = useSavedResults();
  const [metric, setMetric] = useState<MetricKey>("weightKg");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const rows = useMemo(() => (state.status === "ready" ? rowsFrom(state.data.results) : []), [state]);

  const run = async (change: KynResultsChange, done?: string) => {
    setMessage(null);
    try {
      await mutate(change);
      if (done) setMessage(done);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : T.save.unavailable);
    } finally {
      setConfirmId(null);
      setConfirmAll(false);
    }
  };

  return (
    <section id="saved-results" className={styles.savedSection} aria-labelledby="kyn-saved-title">
      <h2 id="kyn-saved-title">{T.trend.title}</h2>
      {state.status === "loading" ? <p className={styles.explain}>{T.save.loading}</p> : null}
      {state.status === "error" ? <p className={styles.softWarning}>{state.message}</p> : null}
      {state.status === "signedOut" ? <SignInPrompt text={T.trend.signedOut} /> : null}
      {message ? <p role="status" className={styles.saveOk}>{message}</p> : null}
      {state.status === "ready" && rows.length === 0 ? <p className={styles.placeholder}>{T.trend.empty}</p> : null}
      {state.status === "ready" && rows.length > 0 ? (
        <>
          <p className={styles.explain}>{T.trend.intro}</p>
          <div className={styles.segmented} role="tablist" aria-label="Measurement">
            {(Object.keys(T.trend.metrics) as MetricKey[]).map((key) => (
              <button key={key} type="button" role="tab" aria-selected={metric === key} className={`${styles.segButton} ${metric === key ? styles.segActive : ""}`} onClick={() => setMetric(key)}>
                {T.trend.metrics[key]}
              </button>
            ))}
          </div>
          <TrendChart rows={rows} metric={metric} />
          <div className={styles.tableWrap}>
            <table className={styles.savedTable}>
              <thead>
                <tr>
                  <th scope="col">{T.trend.table.date}</th><th scope="col">{T.trend.table.weight}</th><th scope="col">{T.trend.table.bmi}</th>
                  <th scope="col">{T.trend.table.waist}</th><th scope="col">{T.trend.table.whr}</th><th scope="col">{T.trend.table.whtr}</th>
                  <th scope="col">{T.trend.table.neck}</th><th scope="col"><span className={styles.srOnly}>Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {[...rows].reverse().map((row) => (
                  <tr key={row.entry.id}>
                    <th scope="row">{formatDate(row.entry.assessedOn)}</th>
                    <td>{Number(row.entry.weightKg).toFixed(1)}</td>
                    <td>{row.bmi?.toFixed(1) ?? "—"}{row.asianLabel ? <small> {row.asianLabel}</small> : null}</td>
                    <td>{row.entry.waistCm === null ? "—" : Number(row.entry.waistCm).toFixed(1)}</td>
                    <td>{row.whr?.toFixed(2) ?? "—"}</td>
                    <td>{row.whtr?.toFixed(2) ?? "—"}</td>
                    <td>{row.entry.neckCm === null ? "—" : Number(row.entry.neckCm).toFixed(1)}</td>
                    <td>
                      {confirmId === row.entry.id ? (
                        <span className={styles.confirmRow}>
                          <button type="button" className={styles.dangerButton} onClick={() => run({ action: "delete", id: row.entry.id })}>{T.trend.confirmDelete}</button>
                          <button type="button" className={styles.ghostButton} onClick={() => setConfirmId(null)}>{T.trend.cancel}</button>
                        </span>
                      ) : (
                        <button type="button" className={styles.ghostButton} onClick={() => setConfirmId(row.entry.id)} aria-label={`${T.trend.deleteOne} ${formatDate(row.entry.assessedOn)}`}>
                          <Trash2 size={13} aria-hidden="true" /> {T.trend.deleteOne}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.deleteAll}>
            {confirmAll ? (
              <>
                <button type="button" className={styles.dangerButton} onClick={() => run({ action: "delete-all" }, T.trend.deletedAll)}>{T.trend.confirmDeleteAll}</button>
                <button type="button" className={styles.ghostButton} onClick={() => setConfirmAll(false)}>{T.trend.cancel}</button>
              </>
            ) : (
              <button type="button" className={styles.ghostButton} onClick={() => setConfirmAll(true)}><Trash2 size={13} aria-hidden="true" /> {T.trend.deleteAll}</button>
            )}
            <small>{T.trend.limit(state.data.maxEntries)}</small>
          </div>
        </>
      ) : null}
    </section>
  );
}
