# Nest Metabolic visual and responsive correction plan

## Scope and guardrails

- Preserve the current Nest identity, copy, routes, medical content, data, imagery, and behavior.
- Treat this as refinement and regression repair, not a redesign.
- Do not invent clinicians, testimonials, outcomes, statistics, partnerships, or regulatory claims.
- Validate changes at 390px, 768px, 1024px, and 1440px.
- Prefer route-owned presentation for highly specific page layouts so markup and CSS cannot deploy independently.

## Audit summary

The current design system is coherent: quiet blue surfaces, dark teal typography, restrained rounded geometry, editorial photography, and consistent primary/secondary actions. The core routes do not produce document-level horizontal overflow at the tested widths. The homepage trust strip intentionally uses a clipped horizontal track; it overflows its own track but not the page.

The highest-risk issue was not a design-system failure. The production How It Works route contained the current editorial component markup while the deployed global CSS asset did not contain any `.how-*` or `.journey-*` rules. That made valid JSX render like largely unstyled HTML. Local and production-mode builds both compiled the rules correctly, so the regression was a page/CSS deployment mismatch rather than invalid JSX, broken nesting, or a Tailwind failure.

## Corrections

### P0 — How It Works route styling deployment mismatch

**Status:** Implemented locally

**Problem:** Current journey markup was present in production, but its route-specific rules were absent from the deployed stylesheet. The hero, grouped journey sections, grids, cards, numbering, surfaces, and responsive stacking therefore lost presentation together.

**Correction:**

- Move the existing How It Works rules from the shared global stylesheet into `app/how-it-works/how-it-works.css`.
- Import that stylesheet directly from the route page.
- Preserve every existing selector, breakpoint, value, piece of content, and component structure.
- Keep reduced-motion behavior with the route rules.

**Acceptance:**

- Desktop hero is a constrained two-column composition.
- Journey groups use the intended asymmetric 12-column card layouts.
- Cards retain images, numbered circles, borders, radii, spacing, and surfaces.
- At and below 980px, the hero stacks and journey layout reflows.
- At and below 760px, all cards form one column with no document overflow.

### P1 — Production asset verification

**Status:** Required before the next deployment

**Problem:** A successful build alone did not guarantee that the production alias served the current route stylesheet.

**Correction:**

- After deployment, inspect the production CSS assets and confirm at least one loaded stylesheet contains `.how-page` and `.journey-card`.
- Hard-refresh the production route and confirm computed styles: `.how-hero-inner { display: grid }`, `.journey-grid { display: grid }`, and `.journey-card` has a non-zero radius.
- Check the production route at 390px and 1440px before promoting or closing the deployment task.

### P1 — Editorial image loading and responsive sources

**Status:** Verify after deployment

**Problem:** During rapid route-to-route automated navigation, lazy images can be inspected before decoding and appear temporarily incomplete. This can obscure genuine missing-asset failures. All referenced source files currently exist in `public/`.

**Correction:**

- On a stable production load, wait for visible above-the-fold images to decode and confirm no image request returns 4xx/5xx.
- Confirm `sizes` produces appropriately sized mobile candidates rather than unnecessarily large downloads.
- Keep only the true hero image prioritized; journey-card images should remain lazy.

### P1 — Header breakpoint confidence

**Status:** Passed current layout audit

**Problem checked:** The full desktop navigation is dense near tablet widths.

**Result:** At the tested 768px viewport, the effective layout width triggers the compact header and no element creates document overflow. Recheck if navigation labels or CTA copy change.

### P2 — Homepage trust-strip containment

**Status:** Passed current layout audit; monitor

**Problem checked:** The animated trust track is intentionally much wider than the viewport and reports off-screen descendants.

**Result:** The strip is clipped correctly and the document width stays equal to the viewport at 390px, 768px, 1024px, and 1440px.

**Future correction only if behavior regresses:** Ensure the track's parent retains overflow clipping, pause or simplify animation under `prefers-reduced-motion`, and do not add global `overflow-x: hidden` as a substitute for fixing a leaking child.

### P2 — Heading hierarchy consistency

**Status:** Passed current audit

**Problem checked:** Oversized headings previously reduced clarity.

**Result:** The How It Works hero now remains deliberately medium-scale (about 40–43px across tested layouts), while broader marketing pages retain stronger display headings. Section headings and card headings preserve clear hierarchy without browser-default rendering.

### P2 — Mobile sticky CTA clearance

**Status:** Passed current audit; monitor long forms

**Problem checked:** The fixed mobile eligibility CTA can cover the last interactive control if a route lacks bottom clearance.

**Result:** Existing footer/mobile spacing provides clearance on audited routes. Recheck whenever a new form or short page is introduced.

### P3 — Content credibility dependencies

**Status:** Content-owner follow-up; no code change

**Problem:** Some credibility improvements require verified clinician, company, legal, or regulatory details.

**Correction:** Add only verified material supplied by the business. Do not use invented profile data, testimonials, statistics, registrations, or partnerships to fill visual gaps.

## Responsive test matrix

| Width | Expected behavior | Current result |
| --- | --- | --- |
| 390px | Compact header, stacked hero/actions/cards, no page overflow | Passed |
| 768px | Compact/tablet navigation, stacked or simplified grids, balanced type | Passed |
| 1024px | Transitional layout without clipped navigation or cards | Passed |
| 1440px | Constrained editorial composition and asymmetric journey grid | Passed |

Routes inspected: home, How It Works, GLP-1 Care, Science, Medical Team, Pricing, Safety, and Assessment.

## Release checklist

- [x] Run ESLint — passed.
- [ ] Run TypeScript without emitting files — attempted; blocked by pre-existing typing errors in `build/sites-vite-plugin.ts`. The Next.js production build's application TypeScript phase passed.
- [x] Run the repository Vinext production build — passed.
- [x] Run the Vercel-equivalent Next.js production build — passed.
- [x] Confirm the route-owned stylesheet appears in compiled CSS — emitted once in a dedicated 6.3KB CSS chunk.
- [x] Recheck How It Works at 390px, 768px, 1024px, and 1440px — grids, card radius, stylesheet presence, and document width passed at every size.
- [ ] Review the production alias only after a separately authorized deployment.

---

## Homepage premium transformation checkpoint

### Scope lock

- Phase 1 covers the homepage and homepage-scoped visual rules only.
- Preserve every existing route, navigation label, clinical statement, price, workflow, image asset, accessibility label, and conversion path.
- Do not redesign assessment, pricing, portal, dashboard, or other pages in this phase.
- Do not deploy. Review and approval happen against the local build.

### Protected baseline

- Repository baseline: commit `5cea50a` (`fix how-it-works journey styling regression`).
- The working tree already contains substantial user-owned changes and remains intact.
- Homepage order remains: hero, care principles, starting pathways, care journey, metabolic ecosystem, GLP-1 education, Nest difference, portal preview, safe progression, welcome experience, medical-team standard, patient-experience standard, care-plan preview, FAQ, final CTA.
- Primary conversion paths remain `/initial-consultation`, `/pricing`, and `/prescription-assistance`.

### Design read

- Preservation-led healthcare homepage for prospective Indian patients.
- Premium editorial and trust-first language within the existing Nest design system.
- Design variance: 5 of 10.
- Motion intensity: 2 of 10.
- Visual density: 4 of 10.

### Reference translation

- Use Lyxaa's editorial pacing, narrow readable measures, human-first photography, and confident asymmetric composition as directional inspiration.
- Use MEDVi's direct conversion hierarchy and immediately understandable care-path framing as directional inspiration.
- Do not copy layouts, assets, claims, guarantees, medication promotion, or US prescribing language.

### Implemented refinements

- Added a homepage-only `.home-premium` scope so visual changes do not leak into other routes.
- Rebalanced the hero into a quieter asymmetric editorial composition and reduced its display scale.
- Replaced the moving care-principles marquee with a stable horizontal trust rail.
- Gave the two patient entry pathways distinct visual hierarchy while preserving both routes and all copy.
- Reworked the four care-path items into an editorial mosaic using the existing photography.
- Converted the Nest-difference cards into a ruled, numbered list.
- Improved contrast and rhythm across the science, portal, progression, welcome, clinical-trust, patient-experience, pricing, FAQ, and final-CTA sequence.
- Fixed a pre-existing mobile bug where the metabolic artwork animation overrode its responsive centering transform.
- Preserved the honest clinician and patient-experience placeholders without inventing identities or testimonials.

### Homepage verification

- [x] 390px mobile visual review and overflow check.
- [x] 768px tablet visual review.
- [x] 1024px transitional-layout visual review and overflow check.
- [x] 1440px desktop visual review.
- [x] Reduced-motion rules retained and homepage motion minimized.
- [x] Targeted ESLint passed for homepage and related components.
- [x] Next.js production build passed, including application TypeScript and all 27 routes.
- [ ] Production review remains intentionally pending because deployment is not authorized.

---

## Nest Metabolic 3.0 creative director checkpoint

### Decision

- Three local browser-rendered directions now exist at `/creative-directions`: Editorial Healthcare, Cinematic Digital Health, and Modern Welcoming Clinical.
- Selected direction: Modern Welcoming Clinical, strengthened by one cinematic full-bleed hero gesture.
- The existing root homepage remains unchanged and available for direct comparison.
- The complete selected candidate is isolated at `/homepage-candidate` and is not linked into the production navigation.

### Audit summary

- The current homepage is coherent and clinically calm, but repeated pale surfaces and familiar card patterns reduce section-to-section momentum.
- Its hero communicates safety but has less visual distinction than the strongest Lyxaa and MEDVi moments.
- Existing clinical boundaries, two patient entry routes, transparent assessment price, portal preview, and honest unverified-profile placeholders are valuable and were preserved.

### Candidate implementation

- Added an original, non-branded editorial hero image featuring an adult Indian man reviewing health information privately at home.
- Added explicit illustrative-image labels so photographed people are not represented as Nest patients or clinicians.
- Created a full-bleed responsive hero with the ₹999 standalone assessment, primary CTA, secondary education CTA, and clinical safeguards above the fold.
- Reframed the two patient entry routes as clearly separate decisions.
- Built an editorial care journey, whole-picture metabolic section, restrained GLP-1 explainer, clinical-trust principles, protected portal presentation, verified-profile policy, pricing preview, FAQ, and final assessment CTA.
- Preserved existing prices, medical copy, care-plan component, routes, business logic and workflows.
- Added a system-design document at `artifacts/Nest-Metabolic-3-Creative-Direction-System-Design.docx`.

### Video recommendation

- Do not autoplay video in the current phase.
- If commissioned later, use a silent 8 to 12 second ambient sequence: morning home context, private health-plan review, clinician conversation detail, and a return to calm domestic space.
- Keep a static poster as the default for reduced motion, constrained bandwidth and accessibility. No treatment imagery, product packaging or dramatic transformation narrative.

### Verification

- [x] Visual iteration one identified and corrected a below-fold tablet CTA.
- [x] Visual iteration two confirmed the revised hero at 390px, 768px and the normal local browser viewport.
- [x] Targeted ESLint passed.
- [x] TypeScript `--noEmit` passed.
- [x] Next.js 16 production build passed with webpack, including all 29 static and dynamic routes.
- [x] Local preview restored on `http://127.0.0.1:5177`.
- [ ] DOCX visual rendering is pending because LibreOffice and Word rendering are unavailable in this environment; section, style and placeholder audits passed.
- [ ] No Vercel deployment or configuration change was performed.

## Consultation payments before launch

- [ ] Connect the merchant account and settlement bank account for the ₹99 clinical pharmacist review and ₹499 doctor consultation.
- [ ] Replace simulated payment in `/glp1-review` with hosted checkout. Verify payment on the server before unlocking the remaining questions or creating a payment or booking record.
- [ ] Test successful, failed, cancelled, and duplicate payment callbacks for both services. Confirm the refund process if a consultation cannot proceed.
