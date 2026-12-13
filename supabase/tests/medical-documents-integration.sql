-- Run as database owner in a migrated test environment.
begin;
insert into auth.users(id, aud, role, email, email_confirmed_at)
select ('30000000-0000-0000-0000-00000000000'||n)::uuid,
  'authenticated','authenticated','document-test-'||n||'@example.invalid',now()
from generate_series(1,5) n;
insert into public.portal_users(id,data)
select 'document-staff-'||n, jsonb_build_object('id','document-staff-'||n,
  'name','Fictional Staff '||n,'role',case when n=5 then 'admin' else 'doctor' end)
from generate_series(3,5) n;
insert into public.portal_accounts(auth_user_id,portal_user_id)
select ('30000000-0000-0000-0000-00000000000'||n)::uuid,'document-staff-'||n
from generate_series(3,5) n;

set local role authenticated;
select set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
select set_config('nest.test.document_patient',public.patient_onboard(
  '{"fullName":"Fictional Document Patient","city":"Kochi","age":30,"heightCm":170,"weightKg":75,"preferredLanguage":"English","phone":""}'
)->>'patientId',true);
select set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000002',true);
select public.patient_onboard(
  '{"fullName":"Other Fictional Patient","city":"Kochi","age":30,"heightCm":170,"weightKg":75,"preferredLanguage":"English","phone":""}'
);
reset role;
insert into public.portal_assessments(id,patient_id,auth_user_id,request_id,answers,report_preparation,intake_approval)
values ('30000000-0000-0000-0000-000000000006',current_setting('nest.test.document_patient'),
 '30000000-0000-0000-0000-000000000001',gen_random_uuid(),'{}','{}','legacy');
insert into public.portal_medical_documents(id,assessment_id,uploader_id,kind,file_name,content_type,size_bytes,consent_version)
values ('30000000-0000-0000-0000-000000000007','30000000-0000-0000-0000-000000000006',
 '30000000-0000-0000-0000-000000000001','lab-report','fictional.pdf','application/pdf',32,'medical-document-preview-v1');

set local role authenticated;
do $test$
declare
  assessment constant uuid := '30000000-0000-0000-0000-000000000006';
  document constant uuid := '30000000-0000-0000-0000-000000000007';
begin
  perform set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
  assert public.portal_can_upload_medical_document(assessment),'Patient cannot attach to own assessment';
  assert exists(select 1 from public.portal_medical_documents where id=document),'Own document hidden';
  assert not has_table_privilege(current_user,'public.portal_medical_documents','INSERT'),'Patient can bypass upload endpoint';
  assert not has_table_privilege(current_user,'public.portal_medical_document_access','INSERT'),'Patient can forge audit records';

  perform set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000002',true);
  assert not public.portal_can_upload_medical_document(assessment),'Another patient can attach';
  assert not exists(select 1 from public.portal_medical_documents where id=document),'Another patient can see document';

  perform set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000005',true);
  assert not exists(select 1 from public.portal_medical_documents where id=document),'Admin can see medical document';
  perform public.assessment_update('admin',jsonb_build_object('action','assign','assessmentId',assessment,'doctorId','document-staff-3'));

  perform set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000004',true);
  assert not exists(select 1 from public.portal_medical_documents where id=document),'Unassigned doctor can see document';
  perform set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000003',true);
  assert exists(select 1 from public.portal_medical_documents where id=document),'Assigned doctor cannot see document';
  assert not public.portal_can_upload_medical_document(assessment),'Doctor can attach as patient';

  perform set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000005',true);
  perform public.portal_manage_staff('{"action":"revoke","staffId":"document-staff-3","reason":"Fictional test doctor access ended."}');
  perform set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000003',true);
  assert not exists(select 1 from public.portal_medical_documents where id=document),'Revoked doctor can still see document';
end
$test$;

reset role;
do $test$
begin
  assert exists(select 1 from storage.buckets where id='nest-medical-documents' and not public
    and file_size_limit=4194304),'Private bucket or size limit missing';
  assert exists(select 1 from pg_policies where schemaname='storage' and tablename='objects'
    and policyname='medical_documents_server_only' and permissive='RESTRICTIVE'),'Direct Storage guard missing';
  assert exists(select 1 from public.portal_medical_document_access where
    document_id='30000000-0000-0000-0000-000000000007' and action='upload'),'Upload audit missing';
end
$test$;
rollback;
select 'PASS: medical document ownership, assignment, revocation, private bucket and audit' as verification;
