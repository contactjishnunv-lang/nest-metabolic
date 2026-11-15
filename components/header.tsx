"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PricingNavPreview } from "@/components/pricing-nav-preview";

const NAV_ITEMS = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "GLP-1 Care", href: "/glp1-care" },
  { label: "Science", href: "/science" },
  { label: "Medical Team", href: "/medical-team" },
  { label: "Pricing", href: "/pricing" },
  { label: "Programmes", href: "/programmes" },
] as const;

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`wordmark ${className}`.trim()}
      aria-label="Nest Metabolic home"
    >
      <span className="wordmark-name">Nest</span>
      <span className="wordmark-descriptor">Metabolic</span>
    </Link>
  );
}

export function NavLinks({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {NAV_ITEMS.map((item) => item.href === "/pricing" ? (
        <PricingNavPreview
          active={pathname === item.href}
          key={item.href}
          mobile={mobile}
          onNavigate={onNavigate}
        />
      ) : (
          <Link
            href={item.href}
            key={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
            onClick={onNavigate}
          >
            {item.label}
          </Link>
        ))}
    </>
  );
}

export function PrimaryButton({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link className="header-cta" href="/#getting-started" onClick={onNavigate}>
      Get Started
    </Link>
  );
}

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="header-menu-trigger" type="button" aria-label="Open navigation menu">
          <Menu aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent className="header-drawer" aria-describedby="mobile-menu-description">
        <SheetHeader className="header-drawer-heading">
          <SheetTitle className="header-drawer-title">
            <Wordmark />
          </SheetTitle>
          <SheetDescription id="mobile-menu-description" className="sr-only">
            Navigate the Nest Metabolic website.
          </SheetDescription>
        </SheetHeader>
        <nav className="header-mobile-nav" aria-label="Mobile primary navigation">
          <NavLinks mobile onNavigate={() => setOpen(false)} />
        </nav>
        <div className="header-drawer-actions">
          <SheetClose asChild>
            <Link className="header-signin header-signin-mobile" href="/portal">
              Sign In
            </Link>
          </SheetClose>
          <PrimaryButton onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function Header() {
  const pathname = usePathname();

  if (pathname.startsWith("/portal")) return null;
  if (pathname === "/glp1-review") return null;

  if (pathname === "/assessment") {
    return <header className="assessment-header">
      <div className="assessment-header-inner">
        <Wordmark />
        <Link href="/" className="assessment-exit-link">Exit assessment</Link>
      </div>
    </header>;
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Wordmark />
        <nav className="header-desktop-nav" aria-label="Primary navigation">
          <NavLinks />
        </nav>
        <div className="header-actions">
          <Link className="header-signin" href="/portal">
            Sign In
          </Link>
          <PrimaryButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
