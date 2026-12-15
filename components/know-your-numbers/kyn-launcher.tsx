"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Gauge } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { KYN_COPY as T } from "@/lib/know-your-numbers/copy.en";
import { KynTool } from "./kyn-tool";
import styles from "./kyn.module.css";

/** Routes where the floating button would distract from a form or duplicate the tool. */
const HIDDEN_PREFIXES = ["/portal", "/assessment", "/onboarding", "/login", "/signup", "/forgot-password", "/reset-password", "/staff-invite", "/glp1-review", "/know-your-numbers"];
const SEEN_KEY = "obenext.know-your-numbers.seen";

export function KynLauncher() {
  const pathname = usePathname() ?? "/";
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  // Tablet/desktop: the docked tab appears after the hero, so it never sits over the hero photo.
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const onScroll = () => setRevealed(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    try {
      setCompact(window.localStorage.getItem(SEEN_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  if (HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  const openTool = () => {
    setOpen(true);
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      {!open ? (
        <button
          type="button"
          className={`${styles.fab} ${isMobile && compact ? styles.fabCompact : ""} ${!revealed ? styles.fabHidden : ""}`}
          onClick={openTool}
          aria-label={T.launcherAria}
          aria-haspopup="dialog"
          data-kyn-fab=""
        >
          <span className={styles.fabIcon} aria-hidden="true"><Gauge size={22} /></span>
          <span className={styles.fabLabel}>{T.launcher}</span>
        </button>
      ) : null}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side={isMobile ? "bottom" : "right"}
          className={`${styles.sheet} ${isMobile ? styles.sheetBottom : ""} kyn-sheet`}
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
    </>
  );
}
