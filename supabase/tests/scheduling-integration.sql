-- Fictional records. Run as database owner in a migrated test database.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at)
select ('40000000-0000-0000-0000-00000000000'||n)::uuid,
  'authenticated','authenticated','schedule-test-'||n||'@example.invalid',now()
from generate_series(1,5) n;
insert into public.portal_users(id,data)
select 'schedule-staff-'||n,jsonb_build_object('id','schedule-staff-'||n,
  'name','Fictional Schedule Staff '||n,'role',case when n=5 then 'admin' else 'doctor' end)
from generate_series(3,5) n;
insert into public.portal_accounts(auth_user_id,portal_user_id)
select ('40000000-0000-0000-0000-00000000000'||n)::uuid,'schedule-staff-'||n
from generate_series(3,5) n;

set local role authenticated;
select set_config('request.jwt.claim.sub','40000000-0000-0000-0000-000000000001',true);
select public.patient_onboard('{"fullName":"Fictional Schedule Patient A","city":"Kochi","age":30,"heightCm":170,"weightKg":75,"preferredLanguage":"English","phone":""}');
select set_config('request.jwt.claim.sub','40000000-0000-0000-0000-000000000002',true);
select public.patient_onboard('{"fullName":"Fictional Schedule Patient B","city":"Kochi","age":30,"heightCm":170,"weightKg":75,"preferredLanguage":"English","phone":""}');
reset role;
insert into public.portal_assessments(id,patient_id,auth_user_id,request_id,answers,report_preparation,intake_approval)
select fixture.assessment::uuid,p.patient_id,p.auth_user_id,gen_random_uuid(),'{}','{}',
  case when fixture.assessment='40000000-0000-0000-0000-000000000006' then 'pending' else 'legacy' end
from (values
  ('40000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000006'),
  ('40000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000007'),
  ('40000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000008')
) fixture(identity,assessment)
join public.portal_patient_profiles p on p.auth_user_id=fixture.identity::uuid;
insert into public.portal_assessment_consents(assessment_id,auth_user_id,patient_id,version,notice)
select id,auth_user_id,patient_id,'assessment-preview-v1','Fictional scheduling test consent'
from public.portal_assessments where id='40000000-0000-0000-0000-000000000006';
set local role authenticated;
do $test$
declare
  patient_a constant text := '40000000-0000-0000-0000-000000000001';
  patient_b constant text := '40000000-0000-0000-0000-000000000002';
  doctor_a constant text := '40000000-0000-0000-0000-000000000003';
  doctor_b constant text := '40000000-0000-0000-0000-000000000004';
  admin_id constant text := '40000000-0000-0000-0000-000000000005';
  assessment_a constant uuid := '40000000-0000-0000-0000-000000000006';
  assessment_b constant uuid := '40000000-0000-0000-0000-000000000007';
  assessment_legacy constant uuid := '40000000-0000-0000-0000-000000000008';
  starts timestamptz := date_bin(interval '30 minutes',now()+interval '1 day',timestamptz '2000-01-01 00:00:00+00');
  request_id uuid := gen_random_uuid();
  slot_a uuid;
  slot_b uuid;
  booking uuid;
  booking_b uuid;
  change jsonb;
  result jsonb;
begin
  perform set_config('request.jwt.claim.sub',patient_b,true);
  begin
    perform public.portal_schedule(jsonb_build_object('action','publish','startsAt',starts));
    raise exception 'Patient can publish availability';
  exception when insufficient_privilege then null; end;
  assert not has_table_privilege(current_user,'public.portal_schedule_bookings','SELECT'),'Direct booking data exposed';

  perform set_config('request.jwt.claim.sub',doctor_a,true);
  begin
    perform public.portal_schedule(jsonb_build_object('action','publish','startsAt',starts+interval '15 minutes'));
    raise exception 'A slot outside the half-hour grid was accepted';
  exception when invalid_parameter_value then null; end;
  result := public.portal_schedule(jsonb_build_object('action','publish','startsAt',starts));
  slot_a := (result->'slots'->0->>'id')::uuid;
  assert slot_a is not null,'Doctor cannot publish';
  result := public.portal_schedule(jsonb_build_object('action','publish','startsAt',starts));
  assert jsonb_array_length(result->'slots')=1,'Doctor published same time twice';
  perform set_config('request.jwt.claim.sub',doctor_b,true);
  result := public.portal_schedule(jsonb_build_object('action','publish','startsAt',starts));
  slot_b := (result->'slots'->0->>'id')::uuid;

  perform set_config('request.jwt.claim.sub',patient_a,true);
  change := jsonb_build_object('action','book','slotId',slot_a,'assessmentId',assessment_a,'requestId',request_id,
    'consent',true,'noticeVersion','scheduling-preview-v2');
  begin
    perform public.portal_schedule(change||'{"consent":false}');
    raise exception 'Booking accepted without consent';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.portal_schedule(change);
    raise exception 'Pending assessment could be booked' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='This assessment is waiting for Admin approval before booking.'; end;
  perform set_config('request.jwt.claim.sub',admin_id,true);
  perform public.assessment_update(null,jsonb_build_object('action','approve-intake','assessmentId',assessment_a));
  perform set_config('request.jwt.claim.sub',patient_a,true);
  assert public.assessment_list()->0->>'status'='submitted','A rejected booking changed the assessment';
  result := public.portal_schedule(change);
  booking := (result->'bookings'->0->>'id')::uuid;
  assert booking is not null and result->'bookings'->0->>'status'='booked','Booking missing';
  assert public.assessment_list()->0->>'assignedDoctorId'='schedule-staff-3','Booked doctor was not assigned';
  assert result->'bookedAssessment'->>'id'=assessment_a::text and result->'bookedAssessment'->>'status'='assigned'
    and result->'bookedAssessment'->>'assignedDoctorId'='schedule-staff-3','Booking response omitted the updated assessment';
  result := public.portal_schedule(change);
  assert (result->'bookings'->0->>'id')::uuid=booking and jsonb_array_length(result->'bookings')=1,'Booking retry duplicated';
  begin
    perform public.portal_schedule(change||jsonb_build_object('slotId',slot_b,'requestId',gen_random_uuid()));
    raise exception 'Patient can book two doctors at the same time' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='This slot or time is no longer available'; end;

  perform set_config('request.jwt.claim.sub',patient_b,true);
  result := public.portal_schedule();
  assert jsonb_array_length(result->'bookings')=0,'Another patient can read the booking';
  begin
    perform public.portal_schedule(change);
    raise exception 'Another patient can book with a different assessment';
  exception when insufficient_privilege then null; end;
  change := change||jsonb_build_object('assessmentId',assessment_b,'requestId',gen_random_uuid());
  begin
    perform public.portal_schedule(change);
    raise exception 'Same slot was booked twice' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='This slot or time is no longer available'; end;
  begin
    perform public.portal_schedule(jsonb_build_object('action','cancel','bookingId',booking));
    raise exception 'Another patient can cancel the booking';
  exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claim.sub',doctor_a,true);
  result := public.portal_schedule();
  assert result->'bookings'->0->>'patientName'='Fictional Schedule Patient A','Booked doctor cannot see patient';
  assert public.assessment_list()->0->>'status'='assigned','Booked doctor cannot see assigned assessment';
  begin
    perform public.portal_schedule(jsonb_build_object('action','no-show','bookingId',booking));
    raise exception 'Doctor can record attendance before end' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='Record attendance after the appointment ends'; end;

  perform set_config('request.jwt.claim.sub',admin_id,true);
  result := public.portal_schedule();
  assert exists(select 1 from jsonb_array_elements(result->'bookings') item where (item->>'id')::uuid=booking),'Admin cannot see booking';
  assert not (result->'bookings'->0 ? 'assessmentReviewerName'),'Same doctor shown as a separate reviewer';
  perform public.assessment_update(null,jsonb_build_object('action','assign','assessmentId',assessment_b,'doctorId','schedule-staff-4'));
  perform public.portal_schedule(jsonb_build_object('action','cancel','bookingId',booking));
  perform set_config('request.jwt.claim.sub',patient_b,true);
  result := public.portal_schedule(change||jsonb_build_object('requestId',gen_random_uuid()));
  assert result->'bookings'->0->>'status'='booked','Cancelled slot was not made available again';
  booking_b := (result->'bookings'->0->>'id')::uuid;
  assert not (result->'bookings'->0 ? 'assessmentReviewerName'),'Admin reviewer information exposed to patient';
  perform set_config('request.jwt.claim.sub',admin_id,true);
  assert exists(select 1 from jsonb_array_elements(public.portal_schedule()->'bookings') item
    where (item->>'id')::uuid=booking_b and item->>'doctorName'='Fictional Schedule Staff 3'
      and item->>'assessmentReviewerName'='Fictional Schedule Staff 4'),'Existing reviewer was overwritten or the two names were not returned';
  perform set_config('request.jwt.claim.sub',doctor_b,true);
  perform public.assessment_update(null,jsonb_build_object('action','review','assessmentId',assessment_b,'patientSummary','Fictional completed review.'));
  result := public.portal_schedule(jsonb_build_object('action','withdraw','slotId',slot_b));
  assert jsonb_array_length(result->'slots')=0,'Withdrawn slot remained visible';
  perform set_config('request.jwt.claim.sub',patient_a,true);
  result := public.portal_schedule();
  assert not exists(select 1 from jsonb_array_elements(result->'slots') item where (item->>'id')::uuid=slot_b),
    'Patient can still see withdrawn slot';
  assert public.assessment_list()->0->>'assignedDoctorId'='schedule-staff-3','Cancellation silently changed the reviewer';

  perform set_config('request.jwt.claim.sub',doctor_a,true);
  result := public.portal_schedule(jsonb_build_object('action','publish','startsAt',starts+interval '30 minutes'));
  slot_a := (result->'slots'->1->>'id')::uuid;
  result := public.portal_schedule(jsonb_build_object('action','publish','startsAt',starts+interval '60 minutes'));
  slot_b := (result->'slots'->2->>'id')::uuid;
  perform set_config('request.jwt.claim.sub',patient_b,true);
  perform public.portal_schedule(change||jsonb_build_object('slotId',slot_a,'requestId',gen_random_uuid()));
  assert exists(select 1 from jsonb_array_elements(public.assessment_list()) item
    where item->>'id'=assessment_b::text and item->>'assignedDoctorId'='schedule-staff-4' and item->>'status'='reviewed'
      and item->>'patientSummary'='Fictional completed review.'),'Booking changed the completed review';
  perform public.portal_schedule((change-'noticeVersion')||jsonb_build_object('slotId',slot_b,'assessmentId',assessment_legacy,'requestId',gen_random_uuid()));
  assert exists(select 1 from jsonb_array_elements(public.assessment_list()) item
    where item->>'id'=assessment_legacy::text and item->>'status'='submitted'),'Older booking consent unexpectedly granted access';
end
$test$;
reset role;

do $test$
begin
  assert (select count(*) from public.portal_schedule_events where actor_id in (
    '40000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000002',
    '40000000-0000-0000-0000-000000000003','40000000-0000-0000-0000-000000000004','40000000-0000-0000-0000-000000000005'
  ))=10,'Scheduling audit has missing or duplicate entries';
  assert (select count(*) from public.portal_audit_events where data->>'action'='assessment.auto-assign'
    and data->>'entityId'='40000000-0000-0000-0000-000000000006')=1,'Automatic assessment assignment was audited more or less than once';
  assert (select count(*) from public.portal_schedule_bookings where assessment_id='40000000-0000-0000-0000-000000000008'
    and consent_version='scheduling-preview-v1')=1,'Legacy scheduling consent version was changed';
end
$test$;
rollback;
select 'PASS: scheduling permission, conflicts, retries, cancellation, audit, automatic assignment and reviewer preservation' as verification;
