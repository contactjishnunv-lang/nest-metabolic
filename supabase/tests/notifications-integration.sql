-- Fictional data only. Run as database owner in migrated staging or local PostgreSQL.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at)
select ('70000000-0000-0000-0000-00000000000'||n)::uuid,'authenticated','authenticated',
  'notification-test-'||n||'@example.invalid',now() from generate_series(1,3) n;
insert into public.portal_users(id,data) values
  ('notification-doctor','{"id":"notification-doctor","role":"doctor","name":"Fictional Notification Doctor"}');
insert into public.portal_accounts(auth_user_id,portal_user_id)
values ('70000000-0000-0000-0000-000000000003','notification-doctor');
set local role authenticated;
select set_config('request.jwt.claim.sub','70000000-0000-0000-0000-000000000001',true);
select public.patient_onboard('{"fullName":"Fictional Notification Patient A","city":"Kochi","age":35,"heightCm":170,"weightKg":74,"preferredLanguage":"English","phone":""}');
select set_config('request.jwt.claim.sub','70000000-0000-0000-0000-000000000002',true);
select public.patient_onboard('{"fullName":"Fictional Notification Patient B","city":"Kochi","age":35,"heightCm":170,"weightKg":74,"preferredLanguage":"English","phone":""}');
reset role;
insert into public.portal_assessments(id,patient_id,auth_user_id,request_id,answers,report_preparation,intake_approval)
select '70000000-0000-0000-0000-000000000004',patient_id,auth_user_id,gen_random_uuid(),'{}','{}','legacy'
from public.portal_patient_profiles where auth_user_id='70000000-0000-0000-0000-000000000001';
insert into public.portal_schedule_slots(id,doctor_id,starts_at)
values ('70000000-0000-0000-0000-000000000005','notification-doctor','2026-10-01 10:00:00+05:30');
insert into public.portal_schedule_bookings(id,slot_id,starts_at,patient_id,assessment_id,request_id,status)
select '70000000-0000-0000-0000-000000000006',s.id,s.starts_at,a.patient_id,a.id,gen_random_uuid(),'attended'
from public.portal_schedule_slots s cross join public.portal_assessments a
where s.id='70000000-0000-0000-0000-000000000005' and a.id='70000000-0000-0000-0000-000000000004';
insert into public.portal_medical_documents(id,assessment_id,uploader_id,kind,file_name,content_type,size_bytes,consent_version)
values ('70000000-0000-0000-0000-000000000007','70000000-0000-0000-0000-000000000004',
  '70000000-0000-0000-0000-000000000001','lab-report','fictional.pdf','application/pdf',32,'medical-document-preview-v1');

set local role authenticated;
do $test$
declare
  patient_a constant text := '70000000-0000-0000-0000-000000000001';
  patient_b constant text := '70000000-0000-0000-0000-000000000002';
  doctor_id constant text := '70000000-0000-0000-0000-000000000003';
  attended constant uuid := '70000000-0000-0000-0000-000000000006';
  order_id constant uuid := '70000000-0000-0000-0000-000000000008';
  slot_start timestamptz := date_bin(interval '30 minutes',now()+interval '1 day',timestamptz '2000-01-01 00:00:00+00');
  slot_id uuid;
  new_booking uuid;
  first_notice uuid;
  result jsonb;
  book_change jsonb;
  cancel_change jsonb;
begin
  assert not has_table_privilege(current_user,'public.portal_notifications','SELECT'),'Direct inbox access enabled';
  assert not has_function_privilege('anon','public.portal_notification_inbox(uuid,boolean)','EXECUTE'),'Anon inbox execution enabled';
  perform set_config('request.jwt.claim.sub',doctor_id,true);
  result := public.portal_schedule(jsonb_build_object('action','publish','startsAt',slot_start));
  slot_id := (result->'slots'->0->>'id')::uuid;
  perform public.portal_consultation_note(attended,'{"action":"save","revision":0,"clinicalNote":"Fictional private note.","patientSummary":"Fictional secret clinical summary.","followUp":null}');
  perform public.portal_consultation_note(attended,'{"action":"sign","revision":1}');
  perform public.portal_consultation_note(attended,'{"action":"sign","revision":1}');
  perform public.portal_consultation_orders(attended,jsonb_build_object('action','issue','requestId',order_id,
    'testName','Fictional test','instructions','Private example lab instructions'));

  perform set_config('request.jwt.claim.sub',patient_a,true);
  book_change := jsonb_build_object('action','book','slotId',slot_id,
    'assessmentId','70000000-0000-0000-0000-000000000004','requestId',gen_random_uuid(),'consent',true);
  result := public.portal_schedule(book_change);
  new_booking := (result->'bookings'->0->>'id')::uuid;
  perform public.portal_schedule(book_change);
  cancel_change := jsonb_build_object('action','cancel','bookingId',new_booking);
  begin
    perform public.portal_schedule(cancel_change);
    raise exception 'Rollback this test action' using errcode='XX001';
  exception when sqlstate 'XX001' then null; end;
  result := public.portal_notification_inbox();
  assert (result->>'unreadCount')::integer=2,'Duplicate or rolled-back notification reached patient';
  perform public.portal_schedule(cancel_change);
  perform public.portal_consultation_orders(attended,jsonb_build_object('action','attach','orderId',order_id,
    'documentId','70000000-0000-0000-0000-000000000007'));

  perform set_config('request.jwt.claim.sub',doctor_id,true);
  result := public.portal_notification_inbox();
  assert (result->>'unreadCount')::integer=3 and exists(
    select 1 from jsonb_array_elements(result->'notifications') item
    where item->>'kind'='lab-report-submitted' and item->>'bookingId'=attended::text
  ),'Doctor notifications or booking targets missing';
  perform public.portal_consultation_orders(attended,jsonb_build_object('action','review','orderId',order_id,
    'summary','Fictional private lab result summary.','followUpRequired',false));

  perform set_config('request.jwt.claim.sub',patient_a,true);
  result := public.portal_notification_inbox();
  assert (result->>'unreadCount')::integer=4 and result::text not like '%Fictional%', 'Patient events missing or private content leaked';
  first_notice := (result->'notifications'->0->>'id')::uuid;
  perform set_config('request.jwt.claim.sub',patient_b,true);
  assert jsonb_array_length(public.portal_notification_inbox()->'notifications')=0,'Another patient can read inbox';
  begin
    perform public.portal_notification_inbox(p_read_id=>first_notice);
    raise exception 'Another patient can change inbox';
  exception when no_data_found then null; end;
  perform set_config('request.jwt.claim.sub',patient_a,true);
  result := public.portal_notification_inbox(p_read_id=>first_notice);
  assert (result->>'unreadCount')::integer=3,'Mark read did not reduce unread count';
  assert result=public.portal_notification_inbox(p_read_id=>first_notice),'Mark read retry changed the response';
  result := public.portal_notification_inbox(p_read_all=>true);
  assert (result->>'unreadCount')::integer=0 and jsonb_array_length(result->'notifications')=4,'Mark all removed records or left unread items';
  perform set_config('request.jwt.claim.sub',doctor_id,true);
  assert (public.portal_notification_inbox()->>'unreadCount')::integer=3,'Patient mark-all changed doctor inbox';
end
$test$;
reset role;
rollback;
select 'PASS: transactional notifications, recipient isolation, generic payloads, read state and retry safety' as verification;
