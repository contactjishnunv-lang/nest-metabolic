begin;
insert into auth.users(id,aud,role,email,email_confirmed_at)
select ('60000000-0000-0000-0000-00000000000'||n)::uuid,'authenticated','authenticated',
  'lab-test-'||n||'@example.invalid',now() from generate_series(1,5) n;
insert into public.portal_users(id,data)
select 'lab-staff-'||n,jsonb_build_object('id','lab-staff-'||n,'name','Fictional Lab Staff '||n,
  'role',case when n=5 then 'admin' else 'doctor' end) from generate_series(3,5) n;
insert into public.portal_accounts(auth_user_id,portal_user_id)
select ('60000000-0000-0000-0000-00000000000'||n)::uuid,'lab-staff-'||n from generate_series(3,5) n;
set local role authenticated;
select set_config('request.jwt.claim.sub','60000000-0000-0000-0000-000000000001',true);
select public.patient_onboard('{"fullName":"Fictional Lab Patient A","city":"Kochi","age":35,"heightCm":170,"weightKg":74,"preferredLanguage":"English","phone":""}');
select set_config('request.jwt.claim.sub','60000000-0000-0000-0000-000000000002',true);
select public.patient_onboard('{"fullName":"Fictional Lab Patient B","city":"Kochi","age":35,"heightCm":170,"weightKg":74,"preferredLanguage":"English","phone":""}');
reset role;
insert into public.portal_assessments(id,patient_id,auth_user_id,request_id,answers,report_preparation)
select '60000000-0000-0000-0000-000000000006',patient_id,auth_user_id,gen_random_uuid(),'{}','{}'
from public.portal_patient_profiles where auth_user_id='60000000-0000-0000-0000-000000000001';
insert into public.portal_schedule_slots(id,doctor_id,starts_at)
values ('60000000-0000-0000-0000-000000000007','lab-staff-3','2026-10-01 10:00:00+05:30');
insert into public.portal_schedule_bookings(id,slot_id,starts_at,patient_id,assessment_id,request_id,status)
select '60000000-0000-0000-0000-000000000008',slot.id,slot.starts_at,assessment.patient_id,assessment.id,
  gen_random_uuid(),'attended'
from public.portal_schedule_slots slot cross join public.portal_assessments assessment
where slot.id='60000000-0000-0000-0000-000000000007' and assessment.id='60000000-0000-0000-0000-000000000006';
insert into public.portal_medical_documents(id,assessment_id,uploader_id,kind,file_name,content_type,size_bytes,consent_version)
select ('60000000-0000-0000-0000-00000000001'||n)::uuid,
  '60000000-0000-0000-0000-000000000006','60000000-0000-0000-0000-000000000001',
  case when n=2 then 'prescription' else 'lab-report' end,'fictional-'||n||'.pdf','application/pdf',32,'medical-document-preview-v1'
from generate_series(1,3) n;

set local role authenticated;
do $test$
declare
  pt constant text := '60000000-0000-0000-0000-000000000001';
  other_pt constant text := '60000000-0000-0000-0000-000000000002';
  doc constant text := '60000000-0000-0000-0000-000000000003';
  other_doc constant text := '60000000-0000-0000-0000-000000000004';
  admin_id constant text := '60000000-0000-0000-0000-000000000005';
  booking constant uuid := '60000000-0000-0000-0000-000000000008';
  report constant uuid := '60000000-0000-0000-0000-000000000011';
  order_id constant uuid := '60000000-0000-0000-0000-000000000021';
  cancelled_id constant uuid := '60000000-0000-0000-0000-000000000022';
  issue jsonb := jsonb_build_object('action','issue','requestId',order_id,
    'testName','Fictional screening test','instructions','Fictional instructions for this test.');
  attach jsonb := jsonb_build_object('action','attach','orderId',order_id,'documentId',report);
  review jsonb := jsonb_build_object('action','review','orderId',order_id,
    'summary','Fictional result was reviewed. Test follow-up requested.','followUpRequired',true);
  result jsonb;
begin
  perform set_config('request.jwt.claim.sub',doc,true);
  begin
    perform public.portal_consultation_orders(booking,issue);
    raise exception 'Unsigned consultation accepted an order';
  exception when insufficient_privilege then null; end;
  perform public.portal_consultation_note(booking,'{"action":"save","revision":0,"clinicalNote":"Fictional private note.","patientSummary":"Fictional visit summary.","followUp":null}');
  perform public.portal_consultation_note(booking,'{"action":"sign","revision":1}');
  perform public.portal_consultation_orders(booking,issue);
  result := public.portal_consultation_orders(booking,issue);
  assert jsonb_array_length(result->'orders')=1,'Order retry duplicated';
  perform public.portal_consultation_orders(booking,issue||jsonb_build_object('requestId',cancelled_id));
  perform public.portal_consultation_orders(booking,jsonb_build_object('action','cancel','orderId',cancelled_id));
  perform public.portal_consultation_orders(booking,'{"action":"refer","requestId":"60000000-0000-0000-0000-000000000023","specialty":"nutrition","instructions":"Fictional referral to discuss the meal plan."}');
  assert not exists(select 1 from public.portal_medical_documents where id=report),'Doctor can see unattached report';
  begin
    perform public.portal_consultation_orders(booking,review);
    raise exception 'Review accepted without a report' using errcode='XX000';
  exception when raise_exception then assert SQLERRM='This order cannot be reviewed in its current state'; end;

  perform set_config('request.jwt.claim.sub',pt,true);
  result := public.portal_consultation_orders(booking);
  assert jsonb_array_length(result->'referrals')=1,'Referral missing from patient view';
  assert exists(select 1 from jsonb_array_elements(result->'orders') o where o->>'status'='cancelled'),'Cancellation missing';
  begin
    perform public.portal_consultation_orders(booking,attach||'{"documentId":"60000000-0000-0000-0000-000000000012"}');
    raise exception 'Prescription could be attached to a lab order';
  exception when insufficient_privilege then null; end;
  perform public.portal_consultation_orders(booking,attach);
  perform public.portal_consultation_orders(booking,attach);
  perform set_config('request.jwt.claim.sub',other_pt,true);
  begin
    perform public.portal_consultation_orders(booking);
    raise exception 'Other patient can view order';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',other_doc,true);
  assert not exists(select 1 from public.portal_medical_documents where id=report),'Other doctor can see attached report';
  perform set_config('request.jwt.claim.sub',doc,true);
  assert (select count(*) from public.portal_medical_documents)=1,'Booked doctor lacks attached report or sees unrelated files';
  perform public.portal_consultation_orders(booking,review);
  perform public.portal_consultation_orders(booking,review);
  perform set_config('request.jwt.claim.sub',pt,true);
  result := public.portal_consultation_orders(booking);
  assert exists(select 1 from jsonb_array_elements(result->'orders') o
    where o->>'status'='reviewed' and o->>'followUpRequired'='true' and o->>'summary'=review->>'summary'),
    'Reviewed summary and follow-up missing';
  perform set_config('request.jwt.claim.sub',admin_id,true);
  assert not exists(select 1 from public.portal_medical_documents where id=report),'Admin can see attached report';
  perform public.portal_manage_staff('{"action":"revoke","staffId":"lab-staff-3","reason":"Fictional lab verification ended."}');
  perform set_config('request.jwt.claim.sub',doc,true);
  assert not exists(select 1 from public.portal_medical_documents where id=report),'Revoked doctor can see attached report';
end
$test$;
reset role;
do $test$
begin
  assert (select count(*) from public.portal_lab_order_events where order_id='60000000-0000-0000-0000-000000000021')=3,
    'Order, attachment and review audit entries missing or duplicated';
end
$test$;
rollback;
select 'PASS: lab order gating, referral visibility, scoped reports, review, retries and revocation' as verification;
