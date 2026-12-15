"use client";

import { Info } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { KYN_COPY as T, type GuideId } from "@/lib/know-your-numbers/copy.en";
import { MeasureFigure, type FigureSex } from "./measure-figure";
import styles from "./kyn.module.css";

export const GUIDE_ORDER: GuideId[] = ["waist", "hip", "neck", "height", "weight"];
const TAPE_GUIDES: GuideId[] = ["waist", "hip", "neck"];

/** The full content of one guide: illustration, summary, steps, key points, common rules. */
export function GuideContent({ id, sex = "female", headingLevel = 3, showTitle = false, showSummary = true }: { id: GuideId; sex?: FigureSex; headingLevel?: 2 | 3; showTitle?: boolean; showSummary?: boolean }) {
  const guide = T.guides[id];
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className={styles.guide}>
      <div className={styles.guideFigures}>
        <MeasureFigure kind={id} alt={guide.imageAlt} sex={sex} />
        {id === "waist" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.guideAnatomy} src="/waist-front-view.webp" width={600} height={800} loading="lazy" decoding="async" alt={T.waistFrontViewAlt} />
        ) : null}
      </div>
      <div className={styles.guideText}>
        {showTitle ? <Heading className={styles.guideTitle}>{guide.title}</Heading> : null}
        {showSummary ? <p className={styles.guideSummary}>{guide.summary}</p> : null}
        <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <div className={styles.keyPoints}>
          <b>Key points</b>
          <ul>{guide.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul>
        </div>
        {TAPE_GUIDES.includes(id) ? (
          <div className={styles.commonRulesBox}>
            <b>For every tape measurement</b>
            <ul className={styles.commonRules}>{T.commonRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          </div>
        ) : null}
        {"note" in guide && guide.note ? <p className={styles.guideNote}>{guide.note}</p> : null}
      </div>
    </div>
  );
}

/**
 * "How to measure" control. Mobile: expandable panel under the input.
 * Desktop: a modal dialog, and focus returns to the input when it closes.
 */
export function GuideToggle({
  id,
  sex,
  open,
  onOpenChange,
  returnFocusTo,
}: {
  id: GuideId;
  sex: FigureSex;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo?: () => HTMLElement | null | undefined;
}) {
  const isMobile = useIsMobile();
  const guide = T.guides[id];

  if (isMobile) {
    return (
      <details className={styles.howTo} open={open} onToggle={(e) => onOpenChange((e.currentTarget as HTMLDetailsElement).open)}>
        <summary><Info size={14} aria-hidden="true" /> {T.howToMeasure}</summary>
        <GuideContent id={id} sex={sex} showSummary={id !== "weight"} />
        <a className={styles.guidePageLink} href="/measurement-guide">{T.guidePageLink}</a>
      </details>
    );
  }

  return (
    <>
      <button type="button" className={styles.howToButton} onClick={() => onOpenChange(true)} aria-haspopup="dialog">
        <Info size={14} aria-hidden="true" /> {T.howToMeasure}
      </button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className={`${styles.guideDialog} kyn-guide-dialog`}
          onCloseAutoFocus={(event) => {
            const target = returnFocusTo?.();
            if (target) {
              event.preventDefault();
              target.focus();
            }
          }}
        >
          <DialogTitle>{T.howToMeasure}: {guide.title.toLowerCase()}</DialogTitle>
          <DialogDescription className={styles.srOnly}>{guide.summary}</DialogDescription>
          <GuideContent id={id} sex={sex} showSummary={id !== "weight"} />
          <a className={styles.guidePageLink} href="/measurement-guide">{T.guidePageLink}</a>
        </DialogContent>
      </Dialog>
    </>
  );
}
