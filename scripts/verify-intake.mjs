import assert from "node:assert/strict";
import { onboardingSchema, assessmentSubmissionSchema, INTAKE_NOTICE_VERSION } from "../lib/intake.ts";
import { safeAuthDestination } from "../lib/auth-destination.ts";

const profile = { fullName:"Test Patient", city:"Kochi", age:30, heightCm:170, weightKg:75, preferredLanguage:"English", phone:"" };
assert.equal(onboardingSchema.safeParse(profile).success,true);
assert.equal(onboardingSchema.safeParse({...profile,role:"admin"}).success,false);
assert.equal(onboardingSchema.safeParse({...profile,patientId:"somebody-else"}).success,false);
assert.equal(onboardingSchema.safeParse({...profile,age:17}).success,false);

const submission = {
  requestId:"10000000-0000-4000-8000-000000000001",
  answers:{age:"30",sex:"Male",height:"170",weight:"75",goal:"Improve metabolic health",concerns:"Test only",history:"None",medications:"None",risk1:"No",risk2:"No",diet:"Mixed diet",activity:"Light activity",sleep:"7-8 hours"},
  reports:{choice:"none",laboratoryPathway:"later",laboratoryName:"",approximateDate:""},
  planInterest:null,consent:true,noticeVersion:INTAKE_NOTICE_VERSION,
};
assert.equal(assessmentSubmissionSchema.safeParse(submission).success,true);
assert.equal(assessmentSubmissionSchema.safeParse({...submission,consent:false}).success,false);
assert.equal(assessmentSubmissionSchema.safeParse({...submission,noticeVersion:"outdated"}).success,false);
assert.equal(assessmentSubmissionSchema.safeParse({...submission,patientId:"somebody-else"}).success,false);
assert.equal(assessmentSubmissionSchema.safeParse({...submission,answers:{...submission.answers,age:"17"}}).success,false);
assert.equal(assessmentSubmissionSchema.safeParse({...submission,reports:{...submission.reports,files:["pretend-upload.pdf"]}}).success,false);
assert.equal(assessmentSubmissionSchema.safeParse({...submission,answers:{...submission.answers,history:"x".repeat(4001)}}).success,false);
for(const destination of ["https://example.invalid","//example.invalid","/\\example.invalid","/auth/signout","/portal/../../auth/signout"]){
  assert.equal(safeAuthDestination(destination),"/portal");
}
assert.equal(safeAuthDestination("/assessment?plan=start"),"/assessment?plan=start");
assert.equal(safeAuthDestination("/reset-password"),"/reset-password");
assert.equal(safeAuthDestination("/reset-password/other"),"/portal");
assert.equal(safeAuthDestination("/onboarding?next=%2Fassessment"),"/onboarding?next=%2Fassessment");
console.log("Intake validation and authentication redirect checks passed.");
