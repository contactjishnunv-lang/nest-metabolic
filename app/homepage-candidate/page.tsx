import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, Beaker, Check, ClipboardCheck, HeartHandshake, LockKeyhole, PackageCheck, ShieldCheck, Stethoscope } from "lucide-react";
import { CarePlanCards } from "@/components/care-plans";
import { FAQAccordion } from "@/components/site-components";
import { faqs } from "@/lib/content";
import styles from "./homepage-candidate.module.css";
import adjustments from "./homepage-candidate-adjustments.module.css";

const steps = [
  ["01", "Share your context", "Complete a private screening and bring any recent reports you already have.", ClipboardCheck],
  ["02", "Meet a clinician", "Your history, medicines, concerns and goals are considered together.", Stethoscope],
  ["03", "Clarify the next step", "Testing or treatment is discussed only when it can support a clinical decision.", Beaker],
  ["04", "Review over time", "If you continue, progress and tolerability are reviewed as one connected picture.", HeartHandshake],
] as const;

const principles = [
  ["Clinical judgement", "A prescription or test is never guaranteed."],
  ["Clear boundaries", "Know what ObeNext provides before you commit."],
  ["Connected follow-up", "Bring treatment, symptoms and progress into one view."],
] as const;

export const metadata = { title: "Homepage Candidate" };

export default function HomepageCandidatePage() {
  return <div className={styles.page}>
    <div className={styles.previewBar}><span>Local concept · Direction C</span><Link href="/">View current homepage</Link><Link href="/creative-directions">Compare directions</Link></div>

    <section className={`${styles.hero} ${adjustments.hero}`}>
      <div className={styles.heroImage}><Image src="/nest-creative-hero-v1.png" alt="Illustrative photograph of an adult reviewing health information privately at home" fill priority sizes="100vw" /></div>
      <div className={styles.heroShade}/>
      <div className={styles.heroContent}>
        <p className={styles.eyebrow}>Doctor-led metabolic care</p>
        <h1>A calmer way to begin metabolic care.</h1>
        <p>Start with a standalone ₹499 Initial Metabolic Assessment. Understand your options before deciding whether continuing care is right for you.</p>
        <div className={styles.actions}><Link className={styles.primary} href="/initial-consultation">View Initial Assessment <ArrowRight size={17}/></Link><Link className={styles.secondary} href="/how-it-works">See how care works</Link></div>
        <div className={styles.heroFoot}><LockKeyhole size={15}/><span>Private screening</span><i/><ShieldCheck size={15}/><span>Independent clinical judgement</span></div>
      </div>
      <p className={styles.imageLabel}>Illustrative image · Not an ObeNext patient</p>
    </section>

    <section className={styles.assurance} aria-label="Care principles">
      {[[Stethoscope,"Doctor guided"],[ShieldCheck,"Prescription only"],[PackageCheck,"Protected handling"],[LockKeyhole,"Privacy first"]].map(([Icon,label])=><div key={String(label)}><Icon size={19}/><span>{String(label)}</span></div>)}
    </section>

    <section className={styles.pathways}>
      <div className={styles.sectionIntro}><p className={styles.eyebrow}>Choose the right first step</p><h2>Start from where you are.</h2><p>Two distinct routes keep assessment separate from prescription support.</p></div>
      <div className={styles.pathGrid}>
        <article className={styles.mainPath}><span>New to ObeNext</span><h3>Begin with a clinical assessment.</h3><p>Share your goals, history, current medicines and existing reports. A clinician determines what, if anything, should happen next.</p><div className={styles.price}><b>₹499</b><small>Standalone assessment</small></div><Link href="/initial-consultation">Explore the assessment <ArrowRight size={16}/></Link></article>
        <article className={styles.altPath}><span>Already have a prescription</span><h3>Use the assistance pathway.</h3><p>Request help with an existing, valid prescription without repeating the initial ObeNext assessment route.</p><Link href="/prescription-assistance">View prescription assistance <ArrowRight size={16}/></Link></article>
      </div>
    </section>

    <section className={styles.journey}>
      <div className={styles.journeyHeader}><p className={styles.eyebrow}>Your care journey</p><h2>One clear step at a time.</h2><p>No rushed promise. No treatment-first checkout. Each stage should make the next decision easier to understand.</p></div>
      <div className={styles.journeyGrid}>
        <div className={styles.journeyImage}><Image src="/nest-clinician-editorial.png" alt="Illustrative clinician reviewing information during a private consultation" fill sizes="(max-width: 800px) 100vw, 44vw"/><p>Illustrative image · Professional care context</p></div>
        <div className={styles.steps}>{steps.map(([number,title,copy,Icon])=><article key={number}><span>{number}</span><Icon size={20}/><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
      </div>
    </section>

    <section className={styles.wholePicture}>
      <div className={styles.wholeIntro}><p className={styles.eyebrow}>The whole picture</p><h2>Metabolic health is more than one number.</h2><p>History, daily patterns, treatment response and appropriate measurements become more useful when they are reviewed together.</p><Link href="/science">Explore the science <ArrowRight size={16}/></Link></div>
      <div className={styles.orbit} aria-label="Connected metabolic factors"><div><Activity size={31}/><b>Your metabolic picture</b><small>Reviewed in clinical context</small></div>{["Nutrition","Sleep","Movement","Stress","Treatment"].map((item,i)=><span key={item} style={{"--i":i} as React.CSSProperties}>{item}</span>)}</div>
    </section>

    <section className={styles.glp}>
      <div className={styles.glpImage}><Image src="/glp1-appetite-editorial.png" alt="Editorial illustration of appetite and metabolic signalling" fill sizes="(max-width: 800px) 100vw, 48vw"/></div>
      <div className={styles.glpCopy}><p className={styles.eyebrow}>Understand before deciding</p><h2>GLP-1 care should begin with context.</h2><p>GLP-1 pathways are involved in appetite signalling, satiety, gastric emptying and glucose regulation. Prescription treatment is considered only after an individual clinical assessment.</p><div className={styles.note}><ShieldCheck size={18}/><span><b>Clinical decisions remain independent.</b><small>Payment does not guarantee treatment or a prescription.</small></span></div><Link href="/glp1-care">Understand GLP-1 care <ArrowRight size={16}/></Link></div>
    </section>

    <section className={styles.principles}>
      <div><p className={styles.eyebrow}>What makes care feel safer</p><h2>Clarity is part of the care.</h2></div>
      <div>{principles.map(([title,copy],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </section>

    <section className={styles.platform}>
      <div className={styles.platformCopy}><p className={styles.eyebrow}>Patient platform</p><h2>Your care, organised in one protected place.</h2><p>Review appointments, reports, care plans, progress and prescription requests through a calm, connected workspace.</p><Link href="/portal/dashboard">Explore the demo portal <ArrowRight size={16}/></Link></div>
      <div className={styles.portalFrame}>
        <aside><b aria-hidden="true">O</b><span>Overview</span><span>Care plan</span><span>Progress</span><span>Reports</span></aside>
        <div><div className={styles.portalHeader}><span>Good morning, Ananya<small>Illustrative patient view</small></span><i>A</i></div><article><small>Current stage</small><h3>Initial consultation complete</h3><span><Check size={15}/> Summary available</span></article><div className={styles.portalRows}><span>Upcoming appointments <b>None scheduled</b></span><span>Lab reports <b>No new results</b></span><span>Continuing care <b>Your choice</b></span></div></div>
      </div>
    </section>

    <section className={styles.team}>
      <div className={styles.teamImage}><Image src="/safe-progression-clinical-review-men.png" alt="Illustrative clinical review between a doctor and an adult patient" fill sizes="(max-width: 800px) 100vw, 45vw"/></div>
      <div><p className={styles.eyebrow}>Medical team</p><h2>Professional profiles should prove, not imply.</h2><p>Clinician names, qualifications, registration details and availability will be shown only after verification. ObeNext will not invent identities or suggest unconfirmed affiliations.</p><Link href="/medical-team">Read our medical standards <ArrowRight size={16}/></Link></div>
    </section>

    <section className={styles.pricing}>
      <div className={styles.sectionIntro}><p className={styles.eyebrow}>Transparent care plans</p><h2>Assess first. Continue only if care fits.</h2><p>Begin with the standalone ₹499 assessment, then choose whether ongoing coordinated care is right for you.</p></div>
      <CarePlanCards compact/>
      <Link className={styles.inlineLink} href="/pricing">Compare plan details <ArrowRight size={16}/></Link>
    </section>

    <section className={styles.faq}><div className={styles.sectionIntro}><p className={styles.eyebrow}>Questions, answered</p><h2>Clarity before you begin.</h2></div><FAQAccordion items={faqs}/></section>

    <section className={styles.final}>
      <div><p className={styles.eyebrow}>Begin with understanding</p><h2>Your first step is an assessment, not a promise.</h2><p>A standalone ₹499 service, with no obligation to join continuing care.</p><Link className={styles.primary} href="/initial-consultation">View Initial Assessment <ArrowRight size={17}/></Link></div>
      <div className={styles.finalPoints}><span><LockKeyhole/>Private screening</span><span><Stethoscope/>Independent clinical judgement</span><span><ShieldCheck/>No treatment guaranteed</span></div>
    </section>
  </div>;
}
