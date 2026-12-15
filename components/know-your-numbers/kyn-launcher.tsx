"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Gauge } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { KYN_COPY as T } from "@/lib/know-your-numbers/copy.en";
import { KynTool } from "./kyn-tool";
import styles from "./kyn.module.css";

/** Routes where the floating button would distract from a form or duplicate the tool. */
const HIDDEN_PREFIXES = ["/portal", "/assessment", "/onboarding", "/login", "/signup", "/forgot-password", "/reset-password", "/staff-invite", "/glp1-review", "/know-your-numbers"];
const subscribeToHydration = () => () => {};
const DESKTOP_LAUNCHER = "(min-width: 768px) and (hover: hover) and (pointer: fine)";

function subscribeToDesktopLauncher(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_LAUNCHER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usesDesktopLauncher() {
  return window.matchMedia(DESKTOP_LAUNCHER).matches;
}

export function KynLauncher() {
  const pathname = usePathname() ?? "/";
  const desktop = useSyncExternalStore(subscribeToDesktopLauncher, usesDesktopLauncher, () => false);
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const ready = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const showLauncher = !HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (!showLauncher || !desktop) return;
    const onScroll = () => setRevealed(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [desktop, showLauncher]);

  if (!showLauncher) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <div className={styles.launcher} data-kyn-launcher="">
        <SheetTrigger asChild>
          <button
            type="button"
            className={`${styles.fab} ${!revealed ? styles.fabHidden : ""}`}
            aria-label={T.launcherAria}
            disabled={!ready}
            data-kyn-fab=""
          >
            <span className={styles.fabIcon} aria-hidden="true"><Gauge size={22} /></span>
            <span className={styles.fabLabel}>{T.launcher}</span>
          </button>
        </SheetTrigger>
      </div>
      <SheetContent
        side={desktop ? "right" : "bottom"}
        className={`${styles.sheet} ${desktop ? "" : styles.sheetBottom} kyn-sheet`}
      >
        <div className={styles.sheetHeader}>
          <SheetTitle asChild><h2>{T.title}</h2></SheetTitle>
          <SheetDescription>{T.intro}</SheetDescription>
          <Link className={styles.openFull} href="/know-your-numbers" onClick={() => setOpen(false)}>
            {T.openFull} <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.sheetBody}>
          <KynTool variant="panel" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
