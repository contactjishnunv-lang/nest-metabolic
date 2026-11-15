-- Integration tests run against migrated fictional records and roll back every change.
begin;
select set_config('request.jwt.claim.sub',(select auth_user_id::text from public.portal_accounts where can_switch_demo_roles and active order by created_at limit 1),true);
set local role authenticated;
do $test$
declare s jsonb; review text; consult text; plan text; fitness text; request text; quote text; before_revision bigint; count_before integer;
begin
 s:=public.portal_snapshot('patient');
 assert jsonb_array_length(s->'patients')=1,'Patient isolation failed';
 assert s->'patients'->0->>'id'='pt-001','Wrong patient';
 before_revision:=(s->>'revision')::bigint;
 begin
  perform public.portal_mutate('patient',jsonb_build_object('action','consultation.complete','consultationId','consult-001','patientSummary','Unauthorized patient request','referNutrition',false,'referFitness',false));
  raise exception 'Patient was allowed to complete consultation';
 exception when insufficient_privilege then null; end;
 begin
  perform public.portal_mutate('pharmacy',jsonb_build_object('action','fulfilment.advance','requestId','rx-003'));
  raise exception 'Unaccepted quote allowed fulfilment';
 exception when insufficient_privilege then null; end;
 begin
  perform public.portal_mutate('patient','{"action":"review.submit","consent":true,"medicationCount":-1,"concerns":[],"patientQuestions":[]}'::jsonb);
  raise exception 'Invalid payload accepted';
 exception when invalid_parameter_value then null; end;
 begin
  perform 1 from public.portal_patients;
  raise exception 'Direct patient table access allowed';
 exception when insufficient_privilege then null; end;
 s:=public.portal_mutate('patient','{"action":"review.submit","consent":true,"medicationCount":2,"concerns":["Integration verification"],"patientQuestions":["What should I ask my doctor?"]}'::jsonb);
 review:=s->'pharmacistReviews'->0->>'id';
 perform public.portal_mutate('admin',jsonb_build_object('action','review.assign','reviewId',review,'pharmacistId','usr-pharmacist-01'));
 perform public.portal_mutate('clinical-pharmacist',jsonb_build_object('action','review.complete','reviewId',review,'summary','Fictional medication review completed for database verification.'));
 s:=public.portal_mutate('patient','{"action":"consultation.book","consent":true,"startsAt":"2026-12-01T10:30:00+05:30","presentingConcern":"Fictional integration verification consultation"}'::jsonb);
 consult:=s->'consultations'->0->>'id';
 perform public.portal_mutate('doctor',jsonb_build_object('action','consultation.complete','consultationId',consult,'patientSummary','Fictional consultation completed for integration verification.','referNutrition',true,'referFitness',true));
 s:=public.portal_snapshot('nutritionist'); plan:=s->'nutritionPlans'->0->>'id';
 perform public.portal_mutate('nutritionist',jsonb_build_object('action','nutrition.save','planId',plan,'notes','Fictional balanced meal plan for integration verification.'));
 perform public.portal_mutate('nutritionist',jsonb_build_object('action','nutrition.publish','planId',plan));
 perform public.portal_mutate('nutritionist',jsonb_build_object('action','nutrition.followup','planId',plan,'followUp','Fictional nutrition follow up for integration verification.'));
 s:=public.portal_snapshot('fitness-trainer'); fitness:=s->'fitnessPlans'->0->>'id';
 perform public.portal_mutate('fitness-trainer',jsonb_build_object('action','fitness.save','planId',fitness,'restrictions',jsonb_build_array('Follow clinician limits')));
 perform public.portal_mutate('fitness-trainer',jsonb_build_object('action','fitness.publish','planId',fitness));
 perform public.portal_mutate('fitness-trainer',jsonb_build_object('action','fitness.followup','planId',fitness,'followUp','Fictional activity follow up for integration verification.'));
 s:=public.portal_mutate('patient','{"action":"prescription.submit","consent":true,"prescriptionReference":"TEST-INTEGRATION-ONLY","coldChainRequired":true}'::jsonb);
 request:=s->'prescriptionRequests'->0->>'id';
 perform public.portal_mutate('pharmacy',jsonb_build_object('action','prescription.verify','requestId',request,'stock','available'));
 s:=public.portal_mutate('pharmacy',jsonb_build_object('action','quotation.issue','requestId',request,'productPrice',1450));
 select value->>'id' into quote from jsonb_array_elements(s->'quotations') where value->>'requestId'=request;
 perform public.portal_mutate('patient',jsonb_build_object('action','quotation.accept','quotationId',quote));
 for step in 1..4 loop perform public.portal_mutate('pharmacy',jsonb_build_object('action','fulfilment.advance','requestId',request)); end loop;
 s:=public.portal_snapshot('patient');
 assert exists(select 1 from jsonb_array_elements(s->'prescriptionRequests') where value->>'id'=request and value->>'fulfillmentStatus'='delivered'),'Fulfilment did not persist';
 assert exists(select 1 from jsonb_array_elements(s->'pharmacistReviews') where value->>'id'=review and value->>'status'='completed' and not value ? 'professionalNote'),'Review visibility or redaction failed';
 assert exists(select 1 from jsonb_array_elements(s->'consultations') where value->>'id'=consult and value->>'status'='completed' and not value ? 'assessment'),'Consultation visibility or redaction failed';
 assert exists(select 1 from jsonb_array_elements(s->'nutritionPlans') where value->>'id'=plan and value->>'status'='revision-due'),'Nutrition plan missing';
 assert exists(select 1 from jsonb_array_elements(s->'fitnessPlans') where value->>'id'=fitness and value->>'status'='published'),'Fitness plan missing';
 assert (s->>'revision')::bigint=before_revision+19,'Revision/audit transaction count incorrect';
 s:=public.portal_snapshot('admin');
 assert not exists(select 1 from jsonb_array_elements(s->'pharmacistReviews') where value ? 'professionalNote'),'Admin clinical note leakage';
 -- A signed-in but unprovisioned account must not see any records.
 perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
 begin perform public.portal_snapshot('admin'); raise exception 'Unprovisioned user could read data';
 exception when insufficient_privilege then null; end;
end $test$;
reset role;
-- A mapped ordinary patient cannot request an administrator role.
-- Restore the fixture owner claim (the prior test intentionally used an unmapped UUID).
select set_config('request.jwt.claim.sub',(select auth_user_id::text from public.portal_accounts where active order by created_at limit 1),true);
update public.portal_accounts set portal_user_id='usr-patient-01',can_switch_demo_roles=false
 where auth_user_id=current_setting('request.jwt.claim.sub')::uuid;
set local role authenticated;
do $test$
begin
 assert public.portal_session(null)->>'role'='patient','Assigned patient mapping missing';
 begin perform public.portal_snapshot('admin'); raise exception 'Patient role escalation allowed';
 exception when insufficient_privilege then null; end;
end $test$;
reset role;
set local role anon;
do $test$
begin
 begin perform public.portal_snapshot('patient'); raise exception 'Anonymous RPC access allowed';
 exception when insufficient_privilege then null; end;
end $test$;
reset role;
rollback;
select 'PASS: complete care workflow, persistence, role isolation, redaction, validation, anonymous denial, and rollback' as verification;
