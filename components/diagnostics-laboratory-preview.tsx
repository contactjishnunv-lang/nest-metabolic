"use client";

import { useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { LaboratorySelection, type LaboratoryChoice } from "@/components/laboratory-selection";

export function DiagnosticsLaboratoryPreview() {
  const [preview, setPreview] = useState<LaboratoryChoice | null>(null);
  return <div className="diagnostics-selection-preview">
    <LaboratorySelection onProceed={setPreview}/>
    {preview && <div className="diagnostics-preview-response" role="status"><Check/><p><b>{preview === "own" ? "Own-laboratory pathway selected for preview" : "Decision-later pathway selected for preview"}</b><span>This state exists only in memory and is cleared when the page reloads. No health or booking information was sent.</span></p><ShieldCheck/></div>}
  </div>;
}
