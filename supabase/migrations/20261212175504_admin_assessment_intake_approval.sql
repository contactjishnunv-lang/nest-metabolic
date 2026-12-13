-- Existing submissions keep their current booking and reviewer access.
alter table public.portal_assessments add column intake_approval text not null default 'legacy'
  check (intake_approval in ('legacy','pending','approved'));
alter table public.portal_assessments alter column intake_approval set default 'pending';
alter table public.portal_assessments add constraint portal_assessments_pending_unassigned
  check (intake_approval<>'pending' or (status='submitted' and assigned_doctor_id is null));

create or replace function nest_private.assessment_list(p_role text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
  actor jsonb := nest_private.portal_actor(p_role)->'user';
  r text := actor->>'role';
  result jsonb;
begin
  select coalesce(jsonb_agg(item.data order by item.submitted_at desc,item.id),'[]'::jsonb) into result
  from (
    select a.id,a.submitted_at,
      jsonb_build_object('id',a.id,'patientId',a.patient_id,'patientName',p.full_name,
        'status',a.status,'submittedAt',a.submitted_at,'assignedDoctorId',a.assigned_doctor_id,
        'planInterest',a.plan_interest,'intakeApproval',a.intake_approval)
      || case when r in ('patient','doctor') then jsonb_build_object('answers',a.answers,
        'reports',a.report_preparation,'patientSummary',a.patient_summary,'consentVersion',c.version)
      when r='admin' and a.intake_approval='pending' then jsonb_build_object('intakeDetails',
        jsonb_build_object('city',p.city,'preferredLanguage',p.preferred_language,'consentRecorded',c.assessment_id is not null))
      else '{}'::jsonb end as data
    from public.portal_assessments a
    join public.portal_patient_profiles p on p.patient_id=a.patient_id
    left join public.portal_assessment_consents c on c.assessment_id=a.id
    where r='admin'
      or (r='patient' and a.patient_id=actor->>'patientId' and a.auth_user_id=auth.uid())
      or (r='doctor' and a.assigned_doctor_id=actor->>'id' and a.intake_approval<>'pending'
        and nest_private.portal_can_access(actor,a.patient_id))
  ) item;
  return result;
end $$;

create or replace function nest_private.assessment_update(p_role text, change jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  session jsonb;
  actor jsonb;
  r text;
  action text := change->>'action';
  a public.portal_assessments%rowtype;
  doctor_id text;
  summary text;
begin
  perform 1 from public.portal_meta where id=1 for update;
  session := nest_private.portal_actor(p_role);
  actor := session->'user';
  r := actor->>'role';
  if jsonb_typeof(change) is distinct from 'object' or length(change::text)>3000 then
    raise exception 'Invalid assessment update' using errcode='22023';
  end if;
  if action='approve-intake' then
    perform nest_private.portal_assert(r='admin' and not (session->>'canSwitchDemoRoles')::boolean,
      'Only authorized administrators can approve intake.');
  end if;
  select * into a from public.portal_assessments where id=(change->>'assessmentId')::uuid for update;
  perform nest_private.portal_assert(a.id is not null,'Assessment not found');

  if action='approve-intake' then
    if a.intake_approval<>'pending' then return nest_private.assessment_list(p_role); end if;
    perform nest_private.portal_assert(exists(select 1 from public.portal_assessment_consents where assessment_id=a.id),
      'Patient consent must be recorded before intake can be approved.');
    update public.portal_assessments set intake_approval='approved' where id=a.id;
  elsif action='assign' then
    perform nest_private.portal_assert(r='admin','Only operations can assign an assessment');
    perform nest_private.portal_assert(a.intake_approval<>'pending','Approve the intake before assigning a doctor.');
    perform nest_private.portal_assert(a.status<>'reviewed','A reviewed assessment cannot be reassigned');
    select u.id into doctor_id from public.portal_users u where u.id=change->>'doctorId' and u.role='doctor'
      and ((session->>'canSwitchDemoRoles')::boolean or exists(
        select 1 from public.portal_accounts d where d.portal_user_id=u.id and d.active and not d.can_switch_demo_roles));
    perform nest_private.portal_assert(doctor_id is not null,'Choose a registered doctor');
    update public.portal_assessments set assigned_doctor_id=doctor_id,status='assigned' where id=a.id;
    perform nest_private.portal_put('assignments',jsonb_build_object('id','intake-assignment-'||a.id,
      'patientId',a.patient_id,'professionalId',doctor_id,'role','doctor','status','active'));
  elsif action='review' then
    perform nest_private.portal_assert(r='doctor' and a.intake_approval<>'pending' and a.assigned_doctor_id=actor->>'id'
      and nest_private.portal_can_access(actor,a.patient_id),'This assessment is not assigned to you');
    summary := trim(change->>'patientSummary');
    if jsonb_typeof(change->'patientSummary') is distinct from 'string' or length(summary) not between 10 and 2000 then
      raise exception 'Enter a review summary between 10 and 2000 characters' using errcode='22023';
    end if;
    insert into public.portal_assessment_reviews(assessment_id,doctor_id,auth_user_id,patient_summary) values(a.id,actor->>'id',auth.uid(),summary);
    update public.portal_assessments set status='reviewed',patient_summary=summary,reviewed_at=now() where id=a.id;
  else
    raise exception 'Unsupported assessment update' using errcode='22023';
  end if;
  perform nest_private.portal_put('auditEvents',jsonb_build_object('id','audit-'||gen_random_uuid(),'at',now(),
    'actorId',actor->>'id','authUserId',auth.uid(),'role',r,'action','assessment.'||action,'entityType','assessment','entityId',a.id),true);
  update public.portal_meta set revision=revision+1,updated_at=now() where id=1;
  return nest_private.assessment_list(p_role);
end $$;

create function nest_private.require_intake_approval_for_booking() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  -- The booking RPC and Admin approval already take the same workspace write lock.
  if exists(select 1 from public.portal_assessments a where a.id=new.assessment_id and a.intake_approval='pending') then
    raise exception 'This assessment is waiting for Admin approval before booking.' using errcode='P0001';
  end if;
  return new;
end $$;
revoke all on function nest_private.require_intake_approval_for_booking() from public, anon, authenticated;
create trigger require_intake_approval_for_booking before insert on public.portal_schedule_bookings
for each row execute function nest_private.require_intake_approval_for_booking();
