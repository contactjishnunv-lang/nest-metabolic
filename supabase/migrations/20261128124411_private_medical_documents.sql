insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nest-medical-documents', 'nest-medical-documents', false, 4194304,
  array['application/pdf', 'image/jpeg', 'image/png']);

-- Only the server's Storage client can access this bucket, even if another
-- feature adds permissive object policies later.
create policy medical_documents_server_only on storage.objects
  as restrictive for all to anon, authenticated
  using (bucket_id <> 'nest-medical-documents')
  with check (bucket_id <> 'nest-medical-documents');

create table public.portal_medical_documents (
  id uuid primary key,
  assessment_id uuid not null references public.portal_assessments(id) on delete restrict,
  uploader_id uuid not null references auth.users(id) on delete restrict,
  kind text not null check (kind in ('lab-report', 'prescription')),
  file_name text not null check (length(file_name) between 1 and 180),
  content_type text not null check (content_type in ('application/pdf','image/jpeg','image/png')),
  size_bytes integer not null check (size_bytes between 1 and 4194304),
  consent_version text not null check (length(consent_version) between 1 and 100),
  created_at timestamptz not null default now()
);
create index portal_medical_documents_assessment_idx
  on public.portal_medical_documents (assessment_id, created_at desc);

create table public.portal_medical_document_access (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.portal_medical_documents(id) on delete restrict,
  actor_id uuid not null,
  action text not null check (action in ('upload', 'download')),
  created_at timestamptz not null default now()
);
create index portal_medical_document_access_document_idx
  on public.portal_medical_document_access (document_id, created_at desc);

alter table public.portal_medical_documents enable row level security;
alter table public.portal_medical_document_access enable row level security;
revoke all on public.portal_medical_documents, public.portal_medical_document_access from public, anon, authenticated, service_role;
grant select on public.portal_medical_documents to authenticated;
grant select, insert on public.portal_medical_documents to service_role;
grant insert on public.portal_medical_document_access to service_role;

create function nest_private.can_access_medical_document(p_assessment_id uuid, p_upload boolean)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.portal_assessments intake
    join public.portal_accounts account on account.auth_user_id = (select auth.uid())
    join public.portal_users staff on staff.id = account.portal_user_id
    where intake.id = p_assessment_id and account.active and not account.can_switch_demo_roles
      and (
        (staff.role = 'patient' and intake.auth_user_id = account.auth_user_id
          and staff.patient_id = intake.patient_id)
        or (not p_upload and staff.role = 'doctor' and intake.assigned_doctor_id = staff.id
          and nest_private.portal_can_access(staff.data, intake.patient_id))
      )
  )
$$;
revoke all on function nest_private.can_access_medical_document(uuid, boolean) from public, anon, authenticated;
grant execute on function nest_private.can_access_medical_document(uuid, boolean) to authenticated;

create policy medical_documents_visible_to_patient_or_assigned_doctor
  on public.portal_medical_documents for select to authenticated
  using (nest_private.can_access_medical_document(assessment_id, false));

create function public.portal_can_upload_medical_document(p_assessment_id uuid)
returns boolean language sql stable security invoker set search_path = '' as $$
  select nest_private.can_access_medical_document(p_assessment_id, true)
$$;
revoke all on function public.portal_can_upload_medical_document(uuid) from public, anon, authenticated;
grant execute on function public.portal_can_upload_medical_document(uuid) to authenticated;

create function nest_private.record_medical_document_upload()
returns trigger language plpgsql set search_path = '' as $$
begin
  insert into public.portal_medical_document_access(document_id, actor_id, action)
    values (new.id, new.uploader_id, 'upload');
  return new;
end
$$;
revoke all on function nest_private.record_medical_document_upload() from public, anon, authenticated;
create trigger record_medical_document_upload
  after insert on public.portal_medical_documents
  for each row execute function nest_private.record_medical_document_upload();
