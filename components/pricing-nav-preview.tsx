"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardCheck,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { CARE_PLAN_SUPPORT, carePlans, initialConsultation } from "@/lib/care-plans";

type PricingNavPreviewProps = {
  active?: boolean;
  mobile?: boolean;
  onNavigate?: () => void;
};

type PreviewOption = {
  description: string;
  duration: string;
  href: string;
  icon: LucideIcon;
  name: string;
  price: number;
};

const startPlan = carePlans.find((plan) => plan.id === "start")!;
const progressPlan = carePlans.find((plan) => plan.id === "progress")!;

const PREVIEW_OPTIONS: PreviewOption[] = [
  {
    name: initialConsultation.name,
    price: initialConsultation.price,
    duration: "One time",
    description: "A standalone doctor-led clinical assessment.",
    href: "/initial-consultation",
    icon: ClipboardCheck,
  },
  {
    name: startPlan.name,
    price: startPlan.price,
    duration: startPlan.duration,
    description: `One month of coordinated metabolic care with ${CARE_PLAN_SUPPORT}.`,
    href: "/pricing#care-plans-title",
    icon: Sprout,
  },
  {
    name: progressPlan.name,
    price: progressPlan.price,
    duration: progressPlan.duration,
    description: `Three months of structured multidisciplinary care with ${CARE_PLAN_SUPPORT}.`,
    href: "/pricing#care-plans-title",
    icon: ChartNoAxesCombined,
  },
];

function formatPrice(price: number) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function PricingNavPreview({ active, mobile = false, onNavigate }: PricingNavPreviewProps) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openPreview = () => {
    cancelClose();
    setOpen(true);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 160);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      if (mobile) toggleRef.current?.focus();
      else rootRef.current?.querySelector<HTMLAnchorElement>(".pricing-nav-trigger")?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobile, open]);

  useEffect(() => () => cancelClose(), []);

  const handleNavigate = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div
      className={`pricing-nav-item${mobile ? " pricing-nav-item--mobile" : ""}`}
      data-open={open}
      ref={rootRef}
      onPointerEnter={(event) => {
        if (!mobile && event.pointerType === "mouse") openPreview();
      }}
      onPointerLeave={(event) => {
        if (!mobile && event.pointerType === "mouse") scheduleClose();
      }}
      onFocusCapture={() => {
        if (!mobile) openPreview();
      }}
      onBlurCapture={(event) => {
        if (!mobile && !event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleClose();
      }}
    >
      <div className="pricing-nav-trigger-row">
        <Link
          className="pricing-nav-trigger"
          href="/pricing"
          aria-current={active ? "page" : undefined}
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="true"
          onClick={handleNavigate}
        >
          Pricing
          {!mobile && <ChevronDown aria-hidden="true" />}
        </Link>
        {mobile && (
          <button
            className="pricing-nav-toggle"
            type="button"
            aria-label={`${open ? "Close" : "Open"} pricing options`}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => {
              cancelClose();
              setOpen((current) => !current);
            }}
            ref={toggleRef}
          >
            <ChevronDown aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        className="pricing-nav-panel"
        id={panelId}
        aria-label="ObeNext care options"
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <div className="pricing-nav-panel-heading">
          <span>Care options</span>
          <span>Clear pricing. Clinician-led care.</span>
        </div>
        <div className="pricing-nav-options">
          {PREVIEW_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <Link className="pricing-nav-option" href={option.href} key={option.name} onClick={handleNavigate}>
                <span className="pricing-nav-option-icon" aria-hidden="true"><Icon /></span>
                <span className="pricing-nav-option-copy">
                  <strong>{option.name}</strong>
                  <small>{option.description}</small>
                </span>
                <span className="pricing-nav-option-price">
                  <strong>₹{formatPrice(option.price)}</strong>
                  <small>{option.duration}</small>
                </span>
                <ArrowUpRight className="pricing-nav-option-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
