-- Run as the database owner against a migrated test database.
begin;
insert into auth.users(id, aud, role, email, email_confirmed_at)
values
 ('20000000-0000-0000-0000-000000000001','authenticated','authenticated','staff-test-admin@example.invalid',now()),
 ('20000000-0000-0000-0000-000000000002','authenticated','authenticated','staff-test-doctor@example.invalid',now()),
 ('20000000-0000-0000-0000-000000000003','authenticated','authenticated','staff-test-unconfirmed@example.invalid',null),
 ('20000000-0000-0000-0000-000000000004','authenticated','authenticated','staff-test-patient@example.invalid',now());
insert into public.portal_users(id,data) values ('staff-test-admin',
 '{"id":"staff-test-admin","role":"admin","name":"Test Administrator"}');
insert into public.portal_accounts(auth_user_id,portal_user_id)
values ('20000000-0000-0000-0000-000000000001','staff-test-admin');

set local role authenticated;
select set_config('request.jwt.claim.sub','20000000-0000-0000-0000-000000000004',true);
select set_config('nest.test.staff_patient',
 public.patient_onboard('{"fullName":"Test Patient","city":"Kochi","age":30,"heightCm":170,"weightKg":75,"preferredLanguage":"English","phone":""}')
 ->>'patientId',true);
do $test$
begin
  begin
    perform public.portal_manage_staff();
    raise exception 'Patient could list staff';
  exception when insufficient_privilege then null; end;
end $test$;

reset role;
insert into public.portal_assessments(id,patient_id,auth_user_id,request_id,answers,report_preparation,intake_approval)
values ('20000000-0000-0000-0000-000000000005',current_setting('nest.test.staff_patient'),
 '20000000-0000-0000-0000-000000000004',gen_random_uuid(),'{}','{}','legacy');
set local role authenticated;
select set_config('request.jwt.claim.sub','20000000-0000-0000-0000-000000000001',true);
do $test$
declare
  change jsonb := '{"action":"approve","name":"Fictional Doctor","email":"staff-test-doctor@example.invalid","role":"doctor","reason":"Fictional credential check completed."}';
  doctor_id text;
begin
  assert public.portal_snapshot('admin')=public.portal_live_snapshot('admin'),
    'Legacy API bypassed the live filter';
  assert not has_function_privilege(current_user,'nest_private.portal_snapshot(text)','EXECUTE'),
    'Live admin can execute the unfiltered implementation';
  begin
    perform public.portal_manage_staff(change||'{"email":"staff-test-unconfirmed@example.invalid"}');
    raise exception 'Unconfirmed identity was approved';
  exception when insufficient_privilege then null; end;
  begin
    perform public.portal_manage_staff(change||'{"email":"staff-test-patient@example.invalid"}');
    raise exception 'Patient was converted to staff';
  exception when insufficient_privilege then null; end;
  select value->>'id' into doctor_id from jsonb_array_elements(public.portal_manage_staff(change))
  where value->>'email'='staff-test-doctor@example.invalid' and (value->>'active')::boolean;
  assert doctor_id is not null,'Approved doctor missing';
  perform set_config('nest.test.staff_doctor',doctor_id,true);
  perform public.assessment_update('admin',jsonb_build_object('action','assign','doctorId',doctor_id,
    'assessmentId','20000000-0000-0000-0000-000000000005'));
end $test$;

select set_config('request.jwt.claim.sub','20000000-0000-0000-0000-000000000002',true);
do $test$
begin
  assert public.portal_session()->>'role'='doctor','Approved role missing';
  assert exists(select 1 from jsonb_array_elements(public.assessment_list('doctor'))
    where value->>'id'='20000000-0000-0000-0000-000000000005'),'Assigned doctor cannot read';
end $test$;

select set_config('request.jwt.claim.sub','20000000-0000-0000-0000-000000000001',true);
do $test$
declare doctor_id text := current_setting('nest.test.staff_doctor');
begin
  perform public.portal_manage_staff(jsonb_build_object('action','revoke','staffId',doctor_id,
    'reason','Fictional access has ended.'));
  assert not exists(select 1 from jsonb_array_elements(public.portal_live_snapshot()->'visibleUsers')
    where value->>'id'=doctor_id),'Revoked doctor still appears in selector';
  assert exists(select 1 from jsonb_array_elements(public.assessment_list('admin'))
    where value->>'id'='20000000-0000-0000-0000-000000000005' and value->>'status'='submitted'),
    'Unfinished assessment did not return to queue';
  begin
    perform public.assessment_update('admin',jsonb_build_object('action','assign','doctorId',doctor_id,
      'assessmentId','20000000-0000-0000-0000-000000000005'));
    raise exception 'Revoked doctor could receive an assignment';
  exception when insufficient_privilege then null; end;
end $test$;

select set_config('request.jwt.claim.sub','20000000-0000-0000-0000-000000000002',true);
do $test$
begin
  begin
    perform public.assessment_list('doctor');
    raise exception 'Revoked doctor could read intake';
  exception when insufficient_privilege then null; end;
end $test$;
reset role;
do $test$
begin
  assert (select count(*) from public.portal_audit_events
    where data->>'entityId'=current_setting('nest.test.staff_doctor')
      and data->>'action' in ('staff.approve','staff.revoke') and data ? 'reason')=2,
    'Staff access audit events missing';
end $test$;
rollback;
select 'PASS: staff approval, role boundaries, legacy snapshot gate, revocation and auditing' as verification;
