-- Run as database owner in a migrated test database.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at)
select ('50000000-0000-0000-0000-00000000000'||n)::uuid,
  'authenticated','authenticated','consultation-test-'||n||'@example.invalid',now()
from generate_series(1,5) n;
insert into public.portal_users(id,data)
select 'consultation-staff-'||n,jsonb_build_object('id','consultation-staff-'||n,
  'name','Fictional Consultation Staff '||n,'role',case when n=5 then 'admin' else 'doctor' end)
from generate_series(3,5) n;
insert into public.portal_accounts(auth_user_id,portal_user_id)
select ('50000000-0000-0000-0000-00000000000'||n)::uuid,'consultation-staff-'||n
from generate_series(3,5) n;
set local role authenticated;
select set_config('request.jwt.claim.sub','50000000-0000-0000-0000-000000000001',true);
select public.patient_onboard('{"fullName":"Fictional Consultation Patient A","city":"Kochi","age":35,"heightCm":170,"weightKg":74,"preferredLanguage":"English","phone":""}');
select set_config('request.jwt.claim.sub','50000000-0000-0000-0000-000000000002',true);
select public.patient_onboard('{"fullName":"Fictional Consultation Patient B","city":"Kochi","age":35,"heightCm":170,"weightKg":74,"preferredLanguage":"English","phone":""}');
reset role;
insert into public.portal_assessments(id,patient_id,auth_user_id,request_id,answers,report_preparation,intake_approval)
select '50000000-0000-0000-0000-000000000006',patient_id,auth_user_id,gen_random_uuid(),'{}','{}','legacy'
from public.portal_patient_profiles where auth_user_id='50000000-0000-0000-0000-000000000001';
insert into public.portal_schedule_slots(id,doctor_id,starts_at)
values ('50000000-0000-0000-0000-000000000007','consultation-staff-3','2026-10-01 10:00:00+05:30'),
       ('50000000-0000-0000-0000-000000000008','consultation-staff-3','2026-10-01 10:30:00+05:30');
insert into public.portal_schedule_bookings(id,slot_id,starts_at,patient_id,assessment_id,request_id,status)
select fixture.id::uuid,slot.id,slot.starts_at,assessment.patient_id,assessment.id,gen_random_uuid(),fixture.status
from (values
  ('50000000-0000-0000-0000-000000000009','50000000-0000-0000-0000-000000000007','attended'),
  ('50000000-0000-0000-0000-000000000010','50000000-0000-0000-0000-000000000008','no-show')
) fixture(id,slot_id,status)
join public.portal_schedule_slots slot on slot.id=fixture.slot_id::uuid
join public.portal_assessments assessment on assessment.id='50000000-0000-0000-0000-000000000006';

set local role authenticated;
do $test$
declare
  patient_a constant text := '50000000-0000-0000-0000-000000000001';
  patient_b constant text := '50000000-0000-0000-0000-000000000002';
  doctor_a constant text := '50000000-0000-0000-0000-000000000003';
  doctor_b constant text := '50000000-0000-0000-0000-000000000004';
  admin_id constant text := '50000000-0000-0000-0000-000000000005';
  attended constant uuid := '50000000-0000-0000-0000-000000000009';
  no_show constant uuid := '50000000-0000-0000-0000-000000000010';
  draft jsonb := '{"action":"save","revision":0,"clinicalNote":"Fictional private consultation detail.","patientSummary":"Fictional patient-facing summary.","followUp":{"date":"2026-12-17","instructions":"Book a fictional follow-up visit."}}';
  signature jsonb := '{"action":"sign","revision":2}';
  result jsonb;
  signed jsonb;
begin
  assert not has_table_privilege(current_user,'public.portal_consultation_notes','SELECT'),'Notes table exposed directly';
  perform set_config('request.jwt.claim.sub',doctor_a,true);
  begin
    perform public.portal_consultation_note(no_show,draft);
    raise exception 'No-show booking accepts a note' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='Mark the appointment attended before writing a consultation note'; end;
  begin
    perform public.portal_consultation_note(attended,draft||'{"followUp":{"date":"2026-10-01","instructions":"This date is too early."}}');
    raise exception 'Invalid follow-up date accepted';
  exception when invalid_parameter_value then null; end;
  result := public.portal_consultation_note(attended,draft);
  assert (result->>'revision')::integer=1 and result ? 'clinicalNote','Draft not saved or missing doctor projection';

  perform set_config('request.jwt.claim.sub',patient_a,true);
  assert public.portal_consultation_note(attended) is null,'Patient can read draft';
  begin
    perform public.portal_consultation_note(attended,draft);
    raise exception 'Patient can write note';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',doctor_b,true);
  begin
    perform public.portal_consultation_note(attended);
    raise exception 'Unassigned doctor can read note';
  exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claim.sub',doctor_a,true);
  result := public.portal_consultation_note(attended,draft||'{"revision":1,"patientSummary":"Revised fictional patient-facing summary."}');
  assert (result->>'revision')::integer=2,'Draft update did not advance revision';
  begin
    perform public.portal_consultation_note(attended,'{"action":"sign","revision":1}');
    raise exception 'Stale draft version was signed' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='This draft changed elsewhere. Reload it before saving or signing'; end;
  signed := public.portal_consultation_note(attended,signature);
  assert signed->>'signedAt' is not null,'Signature missing';
  assert signed=public.portal_consultation_note(attended,signature),'Retry did not return the same signature';
  begin
    perform public.portal_consultation_note(attended,draft||'{"revision":3}');
    raise exception 'Signed note can be edited' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='Signed consultation notes cannot be edited'; end;

  perform set_config('request.jwt.claim.sub',patient_a,true);
  result := public.portal_consultation_note(attended);
  assert result->>'patientSummary'='Revised fictional patient-facing summary.' and not (result ?| array['clinicalNote','revision']),
    'Patient summary missing or private content leaked';
  assert result->'followUp'->>'date'='2026-12-17','Follow-up date missing';
  perform set_config('request.jwt.claim.sub',patient_b,true);
  begin
    perform public.portal_consultation_note(attended);
    raise exception 'Another patient can read summary';
  exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claim.sub',admin_id,true);
  begin
    perform public.portal_consultation_note(attended);
    raise exception 'Admin can read clinical note';
  exception when insufficient_privilege then null; end;
  perform public.portal_manage_staff('{"action":"revoke","staffId":"consultation-staff-3","reason":"Fictional consultation test complete."}');
  perform set_config('request.jwt.claim.sub',doctor_a,true);
  begin
    perform public.portal_consultation_note(attended);
    raise exception 'Revoked doctor retains note access';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',patient_a,true);
  assert public.portal_consultation_note(attended)->>'signedAt' is not null,'Revocation hid the published patient summary';
end
$test$;
reset role;
do $test$
begin
  assert (select count(*) from public.portal_consultation_note_events
    where booking_id='50000000-0000-0000-0000-000000000009' and action='saved')=2,'Draft audit entries missing';
  assert (select count(*) from public.portal_consultation_note_events
    where booking_id='50000000-0000-0000-0000-000000000009' and action='signed'
      and actor_id='50000000-0000-0000-0000-000000000003')=1,'Signature audit is missing or duplicated';
end
$test$;
rollback;
select 'PASS: attended visit, draft privacy, conflicting revision, signature, follow-up and revocation' as verification;
