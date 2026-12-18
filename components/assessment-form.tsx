"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Check, CheckCircle2, CircleHelp, HeartPulse, LockKeyhole, Scale, ShieldAlert, ShieldCheck, Target, UserRound, type LucideIcon } from "lucide-react";
import { CARE_PLAN_SUPPORT, type CarePlan } from "@/lib/care-plans";
import { LabReportStep, type LabReportPreparation } from "@/components/lab-report-step";
import { BmiIndicator } from "@/components/bmi-indicator";
import { getBmiResult } from "@/lib/bmi";
import { assessmentSubmissionSchema, INTAKE_NOTICE, INTAKE_NOTICE_VERSION, type OnboardingInput } from "@/lib/intake";

type FormData = { age:string; sex:string; height:string; weight:string; goal:string; concerns:string; history:string; medications:string; risk1:string; risk2:string; diet:string; activity:string; sleep:string };
const initial: FormData = { age:"", sex:"", height:"", weight:"", goal:"", concerns:"", history:"", medications:"", risk1:"", risk2:"", diet:"", activity:"", sleep:"" };
const labels: Record<keyof FormData,string> = { age:"Age", sex:"Relevant sex information", height:"Height", weight:"Weight", goal:"Primary goal", concerns:"Metabolic concerns", history:"Relevant health history", medications:"Current medicines", risk1:"History requiring specialist review", risk2:"Currently pregnant or breastfeeding", diet:"Food pattern", activity:"Activity", sleep:"Sleep" };
const stepLabels = ["Basics", "Goals", "History", "Safety", "Lifestyle", "Reports", "Review", "Complete"];
type OptionItem = { value:string; description?:string; icon?:LucideIcon };

export function AssessmentForm({ initialPlan, consultationMode = false, profile }: { initialPlan?: CarePlan; consultationMode?: boolean; profile?: OnboardingInput }) {
  const [step,setStep] = useState(0);
  const [safetyQuestion,setSafetyQuestion] = useState(0);
  const [data,setData] = useState(() => profile ? { ...initial, age: String(profile.age), height: String(profile.heightCm), weight: String(profile.weightKg) } : initial);
  const [reports,setReports] = useState<LabReportPreparation>({ choice: "", laboratoryPathway: "", laboratoryName: "", approximateDate: "", demoDocuments: [] });
  const [error,setError] = useState("");
  const [consented,setConsented] = useState(false);
  const [submitting,setSubmitting] = useState(false);
  const [savedId,setSavedId] = useState("");
  const [requestId,setRequestId] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const set = (key:keyof FormData,value:string) => {
    setRequestId(null);
    setData(current => ({...current,[key]:value}));
    if(error) setError("");
  };
  const setReportPreparation = (next: LabReportPreparation) => {
    setRequestId(null);
    setReports(next);
    if(error) setError("");
  };
  const valid = () => {
    const required:(keyof FormData)[][] = [["age","sex","height","weight"],["goal","concerns"],["history","medications"],[],["diet","activity","sleep"],[],[],[]];
    if(required[step].some(key => !data[key])){setError("Please complete each field before continuing.");return false;}
    if(step===3){
      const safetyField: keyof FormData = safetyQuestion===0 ? "risk1" : "risk2";
      if(!data[safetyField]){setError("Choose the option that best reflects your situation.");return false;}
    }
    if(step===0){
      const bmiResult = getBmiResult(data.age,data.height,data.weight);
      if(bmiResult.state==="minor"){setError("This assessment is available to adults aged 18 or older.");return false;}
      if(bmiResult.state==="invalid"){setError(bmiResult.message);return false;}
    }
    if(step===5&&!reports.choice){setError("First choose whether you already have laboratory reports.");return false;}
    setError("");return true;
  };
  const next = async () => {
    if(submitting) return;
    if(!valid()) return;
    if(step===6){
      if(!consented){setError("Read and accept the development-data notice before submitting.");return;}
      const reference = requestId ?? crypto.randomUUID();
      setRequestId(reference);
      const parsed = assessmentSubmissionSchema.safeParse({
        requestId: reference, answers: data,
        reports: { choice: reports.choice, laboratoryPathway: reports.laboratoryPathway, laboratoryName: reports.laboratoryName, approximateDate: reports.approximateDate },
        planInterest: initialPlan?.id ?? null, consent: consented, noticeVersion: INTAKE_NOTICE_VERSION,
      });
      if(!parsed.success){setError(parsed.error.issues[0]?.message ?? "Review your answers.");return;}
      setSubmitting(true);
      try{
        const response=await fetch("/api/assessments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(parsed.data)});
        const result=await response.json() as { id?: string; error?: string };
        if(!response.ok || typeof result.id!=="string") throw new Error(result.error ?? "The assessment could not be saved.");
        setSavedId(result.id);setStep(7);
      }catch(failure){setError(failure instanceof Error ? failure.message : "The assessment could not be saved.");}
      finally{setSubmitting(false);}
      return;
    }
    if(step===3&&safetyQuestion===0){setSafetyQuestion(1);return;}
    setStep(current => Math.min(7,current+1));
  };
  const back = () => {
    setError("");
    if(step===3&&safetyQuestion===1){setSafetyQuestion(0);return;}
    setStep(current=>Math.max(0,current-1));
  };
  useEffect(() => {top.current?.focus();},[step,safetyQuestion]);
  const options = (name:keyof FormData,items:OptionItem[]) => <div className="option-grid">{items.map((item,index) => {
    const Icon = item.icon;
    const id = `${name}-option-${index}`;
    return <div className="option-card" key={item.value}><input id={id} type="radio" name={name} value={item.value} checked={data[name]===item.value} onChange={event => set(name,event.target.value)}/><label htmlFor={id}><span className="option-card-main">{Icon&&<span className="option-card-icon" aria-hidden="true"><Icon size={20}/></span>}<span className="option-card-copy"><b>{item.value}</b>{item.description&&<small>{item.description}</small>}</span></span><i className="option-card-indicator" aria-hidden="true"><Check size={15}/></i></label></div>;
  })}</div>;

  const pages = [
    <div className="assessment-personal-step" key="basics"><div className="assessment-heading-lockup"><span aria-hidden="true"><UserRound size={21}/></span><div><p className="assessment-kicker">Preliminary information</p><h1>Tell us about you.</h1></div></div><p className="lede">These basics help a clinician understand your starting point.</p><div className="field-grid"><Field label="Age" type="number" value={data.age} onChange={value=>set("age",value)} suffix="years"/><div className="field"><label htmlFor="sex">Relevant sex information</label><select id="sex" value={data.sex} onChange={event=>set("sex",event.target.value)}><option value="">Select</option><option>Female</option><option>Male</option><option>Intersex / another variation</option><option>Prefer to discuss with clinician</option></select></div><Field label="Height" type="number" value={data.height} onChange={value=>set("height",value)} suffix="cm"/><Field label="Weight" type="number" value={data.weight} onChange={value=>set("weight",value)} suffix="kg"/></div><BmiIndicator age={data.age} height={data.height} weight={data.weight}/></div>,
    <div key="goals"><p className="assessment-kicker">Your priorities</p><h1>What would you like support with?</h1><p className="lede">Choose the goal that feels most important right now.</p>{options("goal",[
      { value:"Improve metabolic health", description:"Build a clearer picture of your metabolic health.", icon:HeartPulse },
      { value:"Manage weight", description:"Discuss clinically appropriate weight-management support.", icon:Scale },
      { value:"Understand appetite patterns", description:"Explore hunger, fullness and eating patterns.", icon:Activity },
      { value:"Support a diagnosed condition", description:"Review an existing diagnosis with a clinician.", icon:Target },
    ])}<div className="field assessment-spaced-field"><label htmlFor="concerns">What concerns you most?</label><textarea id="concerns" value={data.concerns} onChange={event=>set("concerns",event.target.value)} placeholder="For example: appetite changes, weight history, energy or lab results"/></div></div>,
    <div key="history"><h1>Your medical history.</h1><p className="lede">Share what you know. A clinician will review this information; it does not create a diagnosis.</p><div className="field-grid"><div className="field"><label htmlFor="history">Health history</label><textarea id="history" value={data.history} onChange={event=>set("history",event.target.value)} placeholder="Conditions, procedures, allergies, or none"/></div><div className="field"><label htmlFor="medications">Current medicines</label><textarea id="medications" value={data.medications} onChange={event=>set("medications",event.target.value)} placeholder="Names and doses if known, or none"/></div></div></div>,
    <div className="safety-question-screen" key={`safety-${safetyQuestion}`}><div className="assessment-step-intro"><div className="assessment-heading-lockup"><span aria-hidden="true">{safetyQuestion===0?<ShieldAlert size={21}/>:<HeartPulse size={21}/>}</span><div><p className="assessment-kicker">Safety screening</p><h1>{safetyQuestion===0?"A careful first check.":"A private safety question."}</h1></div></div><p className="lede">These answers flag information for clinician review. They do not diagnose or determine treatment.</p></div><div className="safety-question-card"><div className="safety-question-meta"><span>Question {safetyQuestion+1} of 2</span><span className="safety-question-dots" aria-hidden="true"><i className="is-active"/><i className={safetyQuestion===1?"is-active":""}/></span></div><h2>{safetyQuestion===0?"Have you had a condition your doctor said needs specialist review before weight-management treatment?":"Are you currently pregnant or breastfeeding?"}</h2><p className="safety-question-helper">{safetyQuestion===0?"Your answer helps your clinician understand whether additional assessment may be needed.":"This information helps a clinician understand which care pathways may be appropriate to discuss."}</p>{safetyQuestion===0?options("risk1",[
      { value:"Yes", description:"A doctor has recommended specialist review.", icon:ShieldAlert },
      { value:"No", description:"I have not been advised to seek specialist review.", icon:ShieldCheck },
      { value:"Not sure", description:"I would prefer to discuss this with a clinician.", icon:CircleHelp },
    ]):options("risk2",[
      { value:"Yes", description:"I am currently pregnant or breastfeeding.", icon:HeartPulse },
      { value:"No", description:"This does not currently apply to me.", icon:ShieldCheck },
      { value:"Not applicable / prefer to discuss", description:"I would prefer to discuss this privately.", icon:CircleHelp },
    ])}</div></div>,
    <div key="lifestyle"><h1>Your day-to-day pattern.</h1><p className="lede">This helps make future guidance more relevant to your life in India.</p><div className="field-grid"><div className="field"><label htmlFor="diet">Food pattern</label><select id="diet" value={data.diet} onChange={event=>set("diet",event.target.value)}><option value="">Select</option>{["Vegetarian","Non-vegetarian","Vegan","Mixed diet","Other / prefer to discuss"].map(item=><option key={item}>{item}</option>)}</select></div><div className="field"><label htmlFor="activity">Usual activity</label><select id="activity" value={data.activity} onChange={event=>set("activity",event.target.value)}><option value="">Select</option>{["Mostly seated","Light activity","Moderate activity","High activity"].map(item=><option key={item}>{item}</option>)}</select></div><div className="field"><label htmlFor="sleep">Typical sleep</label><select id="sleep" value={data.sleep} onChange={event=>set("sleep",event.target.value)}><option value="">Select</option>{["Under 5 hours","5-6 hours","7-8 hours","Over 8 hours","Varies significantly"].map(item=><option key={item}>{item}</option>)}</select></div></div></div>,
    <LabReportStep key="reports" value={reports} onChange={setReportPreparation} connected/>,
    <div key="review"><h1>Review your answers.</h1><p className="lede">You can go back to make changes before continuing from this demo assessment.</p><div className="review-grid">{(Object.keys(data) as (keyof FormData)[]).map(key=><div className="review-row" key={key}><b>{labels[key]}</b><span>{data[key]||"Not provided"}</span></div>)}<div className="review-row"><b>Laboratory reports</b><span>{reports.choice === "have" ? "Available now" : reports.choice === "none" ? "None available" : "Not provided"}</span></div><div className="review-row"><b>Future laboratory preference</b><span>{reports.laboratoryPathway === "own" ? "Use a qualified laboratory I choose" : reports.laboratoryPathway === "partner" ? "Explore a verified partner when available" : reports.laboratoryPathway === "later" ? "Decide after clinician consultation" : "Not selected"}</span></div></div></div>,
    <div className="assessment-complete" key="complete"><CheckCircle2 size={54}/><h1>Your assessment is saved.</h1><p className="lede">Your fictional answers and consent were submitted to your patient account. Admin reviews the intake before booking or doctor assignment becomes available.</p><p>Reference: {savedId}</p><div className="assessment-complete-actions"><Link className="button primary" href="/portal">View my submission <ArrowRight size={17}/></Link></div><p className="price-disclaimer">No appointment, payment, diagnosis or treatment approval was created.</p></div>,
  ];

  const progressValue = step===3 ? step+(safetyQuestion+1)/2 : step+1;
  const progressPercent = Math.round((progressValue/8)*100);
  const isWideStep = [0,2,4,5,6].includes(step);
  const continueDisabled = step===3 && !(safetyQuestion===0 ? data.risk1 : data.risk2);
  const visualTheme = step===0 ? " is-personal" : step===3 ? (safetyQuestion===0 ? " is-clinical-safety" : " is-reproductive") : [1,4].includes(step) ? " is-warm" : " is-clinical";

  return <section className={`section-shell assessment-shell${isWideStep?" is-wide":""}${step===3?" is-safety":""}${visualTheme}`}>
    {(consultationMode||initialPlan)&&<div className="assessment-plan-context"><span><ShieldCheck size={18}/></span><div><small>{initialPlan?"Care plan interest":"Intended next step"}</small><b>{initialPlan?`${initialPlan.name} at ₹${initialPlan.price.toLocaleString("en-IN")} · ${CARE_PLAN_SUPPORT}`:"Initial Metabolic Assessment at ₹499"}</b><p>This context is informational. Screening does not guarantee appointment availability, treatment or create a payment.</p></div></div>}
    <div className="form-card" ref={top} tabIndex={-1}>
      <div className="assessment-progress-head"><div><small>Metabolic assessment</small><b>{stepLabels[step]}</b></div><span>{step===3?`Step 4 of 8 · Question ${safetyQuestion+1} of 2`:`Step ${Math.min(step+1,8)} of 8 · ${progressPercent}%`}</span></div>
      <div className="progress-bar" role="progressbar" aria-label={`Assessment progress, ${stepLabels[step]}, step ${step+1} of 8`} aria-valuemin={0} aria-valuemax={8} aria-valuenow={progressValue}><span style={{width:`${progressPercent}%`}}/></div>
      <div className="assessment-page" key={`${step}-${step===3?safetyQuestion:0}`}>{pages[step]}</div>
      {error&&<p role="alert" className="error">{error}</p>}
      {step===6&&<label className="intake-consent"><input type="checkbox" checked={consented} disabled={submitting} onChange={event=>setConsented(event.target.checked)}/><span>{INTAKE_NOTICE}</span></label>}
      {step<7&&<div className="form-actions"><button className="button secondary assessment-back-button" type="button" disabled={step===0||submitting} onClick={back}><ArrowLeft size={17}/>Back</button><button className="button primary" type="button" disabled={continueDisabled||submitting} onClick={next}>{submitting?"Saving assessment…":step===6?"Submit assessment":"Continue"}<ArrowRight size={17}/></button></div>}
      <p className="microcopy"><LockKeyhole size={14}/>Development preview. Use fictional information only. Answers are stored when you submit.</p>
    </div>
  </section>;
}

function Field({label,type,value,onChange,suffix}:{label:string;type:string;value:string;onChange:(value:string)=>void;suffix:string}){const id=label.toLowerCase();return <div className="field"><label htmlFor={id}>{label} ({suffix})</label><input id={id} type={type} inputMode="numeric" min="0" value={value} onChange={event=>onChange(event.target.value)}/></div>;}
