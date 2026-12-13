-- Synthetic identities and every change are rolled back; no emails or real patient data.
begin;
select set_config('nest.test.owner',(select auth_user_id::text from public.portal_accounts where can_switch_demo_roles and active limit 1),true);
select set_config('nest.test.a',gen_random_uuid()::text,true);
select set_config('nest.test.b',gen_random_uuid()::text,true);
select set_config('nest.test.admin',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data)
select current_setting('nest.test.'||x)::uuid,'authenticated','authenticated',
 'intake-test-'||current_setting('nest.test.'||x)||'@example.invalid',now(),'{}'::jsonb,'{}'::jsonb from unnest(array['a','b','admin']) x;
insert into public.portal_users(id,data) values ('usr-intake-approval-admin',
 '{"id":"usr-intake-approval-admin","name":"Fictional Intake Admin","role":"admin"}');
insert into public.portal_accounts(auth_user_id,portal_user_id)
values (current_setting('nest.test.admin')::uuid,'usr-intake-approval-admin');
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('nest.test.a'),true);
do $test$
declare p jsonb; result jsonb; retry jsonb; submit jsonb; id uuid; revision bigint; entries jsonb;
begin
 p:=public.patient_onboard('{"fullName":"Fictional Patient A","city":"Kochi","age":30,"heightCm":170,"weightKg":75,"preferredLanguage":"English","phone":""}'::jsonb);
 assert p->>'patientId' is not null,'Onboarding failed';
 perform set_config('nest.test.patient',p->>'patientId',true);
 assert public.patient_profile()->>'fullName'='Fictional Patient A','Own profile unavailable';
 assert jsonb_array_length(public.portal_live_snapshot()->'patients')=1,'Live patient workspace includes fixtures';
 assert public.portal_live_snapshot()->'patients'->0->>'id'=p->>'patientId','Live workspace has the wrong patient';
 retry:=public.patient_onboard('{"fullName":"Fictional Patient A","city":"Kochi","age":30,"heightCm":170,"weightKg":75,"preferredLanguage":"English","phone":""}'::jsonb);
 assert retry->>'patientId'=p->>'patientId' and retry->>'created'='false','Onboarding duplicate';
 begin perform public.portal_mutate('patient','{"action":"review.submit","consent":true,"medicationCount":0,"concerns":[],"patientQuestions":[]}'::jsonb); raise exception 'Ordinary patient invoked legacy paid demo';
 exception when insufficient_privilege then null; end;
 begin perform 1 from public.portal_patient_profiles; raise exception 'Raw profile table access allowed';
 exception when insufficient_privilege then null; end;
 begin perform public.portal_session('admin'); raise exception 'Patient escalated to admin';
 exception when insufficient_privilege then null; end;
 submit:=jsonb_build_object('requestId',gen_random_uuid(),'answers','{"age":"30","sex":"Male","height":"170","weight":"75","goal":"Improve metabolic health","concerns":"Fictional test concerns","history":"None","medications":"None","risk1":"No","risk2":"No","diet":"Mixed diet","activity":"Light activity","sleep":"7-8 hours"}'::jsonb,
 'reports','{"choice":"none","laboratoryPathway":"later","laboratoryName":"","approximateDate":""}'::jsonb,'planInterest',null,'consent',true,'noticeVersion','assessment-preview-v1');
 begin perform public.assessment_submit(submit||'{"consent":false}'::jsonb); raise exception 'Missing consent accepted';
 exception when invalid_parameter_value then null; end;
 begin perform public.assessment_submit(jsonb_set(submit,'{answers,age}','"17"'::jsonb)); raise exception 'Minor assessment accepted';
 exception when invalid_parameter_value then null; end;
 result:=public.assessment_submit(submit); id:=(result->>'id')::uuid;
 perform set_config('nest.test.assessment',id::text,true);
 retry:=public.assessment_submit(submit);
 assert retry->>'id'=id::text and retry->>'created'='false','Assessment retry duplicated';
 begin perform public.assessment_submit(jsonb_set(submit,'{answers,concerns}','"Changed fictional concerns"'::jsonb)); raise exception 'Request key reused for changed answers';
 exception when unique_violation then null; end;
 entries:=public.assessment_list(null);
 assert jsonb_array_length(entries)=1 and entries->0->>'id'=id::text,'Patient cannot read own submission';
 assert entries->0 ? 'answers','Patient answer readback missing';
 assert entries->0->>'intakeApproval'='pending' and not (entries->0 ? 'intakeDetails'),'New submissions must wait for Admin approval';
 begin perform public.assessment_update(null,jsonb_build_object('action','approve-intake','assessmentId',id));
 raise exception 'Patient could approve their intake'; exception when insufficient_privilege then null; end;
 begin perform 1 from public.portal_assessments; raise exception 'Direct assessment access allowed';
 exception when insufficient_privilege then null; end;
end $test$;
select set_config('request.jwt.claim.sub',current_setting('nest.test.b'),true);
do $test$ begin
 perform public.patient_onboard('{"fullName":"Fictional Patient B","city":"Kochi","age":35,"heightCm":175,"weightKg":80,"preferredLanguage":"Malayalam","phone":""}'::jsonb);
 assert jsonb_array_length(public.assessment_list(null))=0,'Patient B read patient A';
 begin perform public.assessment_update('patient',jsonb_build_object('action','review','assessmentId',current_setting('nest.test.assessment'),'patientSummary','Unauthorized review must be rejected.'));
 raise exception 'Patient wrote review'; exception when insufficient_privilege then null; end;
end $test$;
select set_config('request.jwt.claim.sub',current_setting('nest.test.admin'),true);
do $test$
declare
 id uuid := current_setting('nest.test.assessment')::uuid;
 item jsonb;
 approve jsonb := jsonb_build_object('action','approve-intake','assessmentId',id);
begin
 select value into item from jsonb_array_elements(public.assessment_list(null)) where value->>'id'=id::text;
 assert item->'intakeDetails'->>'city'='Kochi' and (item->'intakeDetails'->>'consentRecorded')::boolean,
   'Admin did not receive the administrative review fields';
 assert not (item ?| array['answers','reports','patientSummary']),'Admin received confidential assessment contents';
 begin perform public.assessment_update(null,jsonb_build_object('action','assign','assessmentId',id,'doctorId','usr-doctor-01'));
 raise exception 'Admin assigned a pending intake'; exception when insufficient_privilege then
   assert SQLERRM='Approve the intake before assigning a doctor.';
 end;
 perform public.assessment_update(null,approve);
 perform public.assessment_update(null,approve);
 select value into item from jsonb_array_elements(public.assessment_list(null)) where value->>'id'=id::text;
 assert item->>'intakeApproval'='approved' and item->>'status'='submitted' and item->>'assignedDoctorId' is null,
   'Intake approval did not keep assignment separate';
end $test$;
select set_config('request.jwt.claim.sub',current_setting('nest.test.owner'),true);
do $test$
declare records jsonb;
begin
 records:=public.assessment_list('admin');
 assert not exists(select 1 from jsonb_array_elements(public.portal_live_snapshot()->'patients') where value->>'id'='pt-001'),'Live admin workspace includes fixture patient';
 begin perform public.portal_live_snapshot('doctor'); raise exception 'Live admin role impersonation allowed';
 exception when insufficient_privilege then null; end;
 assert exists(select 1 from jsonb_array_elements(records) where value->>'id'=current_setting('nest.test.assessment')),'Admin missing intake';
 assert not exists(select 1 from jsonb_array_elements(records) where value ? 'answers' or value ? 'reports'),'Admin clinical answer leakage';
 perform public.assessment_update('admin',jsonb_build_object('action','assign','assessmentId',current_setting('nest.test.assessment'),'doctorId','usr-doctor-01'));
 perform public.assessment_update('admin',jsonb_build_object('action','assign','assessmentId',current_setting('nest.test.assessment'),'doctorId','usr-doctor-02'));
 assert not exists(select 1 from jsonb_array_elements(public.assessment_list('doctor')) where value->>'id'=current_setting('nest.test.assessment')),'Reassigned doctor retained intake access';
 begin perform public.assessment_update('doctor',jsonb_build_object('action','review','assessmentId',current_setting('nest.test.assessment'),'patientSummary','Unassigned reviewer must be denied.'));
 raise exception 'Unassigned doctor could review'; exception when insufficient_privilege then null; end;
 perform public.assessment_update('admin',jsonb_build_object('action','assign','assessmentId',current_setting('nest.test.assessment'),'doctorId','usr-doctor-01'));
 records:=public.assessment_list('doctor');
 assert exists(select 1 from jsonb_array_elements(records) where value->>'id'=current_setting('nest.test.assessment') and value ? 'answers'),'Assigned doctor cannot read';
 perform public.assessment_update('doctor',jsonb_build_object('action','review','assessmentId',current_setting('nest.test.assessment'),'patientSummary','Fictional assessment reviewed. Follow-up can be discussed.'));
 perform public.portal_mutate('admin','{"action":"demo.reset"}'::jsonb);
 assert exists(select 1 from jsonb_array_elements(public.assessment_list('doctor')) where value->>'id'=current_setting('nest.test.assessment')),'Demo reset removed new assignment';
end $test$;
select set_config('request.jwt.claim.sub',current_setting('nest.test.a'),true);
do $test$ declare entries jsonb; begin
 entries:=public.assessment_list(null);
 assert entries->0->>'status'='reviewed' and entries->0->>'patientSummary' is not null,'Patient missing review result';
end $test$;
reset role;
do $test$ begin
 assert (select count(*) from public.portal_assessment_consents where assessment_id=current_setting('nest.test.assessment')::uuid)=1,'Consent missing or duplicated';
 assert (select count(*) from public.portal_assessment_reviews where assessment_id=current_setting('nest.test.assessment')::uuid)=1,'Review history missing';
 assert (select count(*) from public.portal_audit_events where data->>'action'='assessment.approve-intake'
   and data->>'entityId'=current_setting('nest.test.assessment'))=1,'Approval audit entry missing or duplicated';
end $test$;
set local role anon;
do $test$ begin
 begin perform public.patient_onboard('{}'::jsonb); raise exception 'Anonymous onboarding allowed';
 exception when insufficient_privilege then null; end;
end $test$;
reset role;
rollback;
select 'PASS: onboarding, idempotency, consent, patient isolation, role escalation, assignment, review, direct-access denial and demo-reset preservation' as verification;
