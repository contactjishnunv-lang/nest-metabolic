-- Record the disclosure the patient actually accepted. Older clients can still book with v1.
do $migration$
declare
  source text := pg_get_functiondef('nest_private.portal_schedule(jsonb)'::regprocedure);
  original constant text := $sql$insert into public.portal_schedule_bookings(slot_id,starts_at,patient_id,assessment_id,request_id)
        values(slot.id,slot.starts_at,patient,assessment_key,request_key) returning id into event_booking;$sql$;
  replacement constant text := $sql$insert into public.portal_schedule_bookings(slot_id,starts_at,patient_id,assessment_id,request_id,consent_version)
        values(slot.id,slot.starts_at,patient,assessment_key,request_key,
          case when p_change->>'noticeVersion'='scheduling-preview-v2' then 'scheduling-preview-v2'
            else 'scheduling-preview-v1' end) returning id into event_booking;$sql$;
begin
  if strpos(source,original)=0 then raise exception 'Unexpected booking insert definition'; end if;
  execute replace(source,original,replacement);
end $migration$;

create function nest_private.assign_assessment_on_booking() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  assessment public.portal_assessments%rowtype;
  reviewer_id text;
  patient_user_id text;
begin
  -- Booking, manual assignment and staff revocation already share the portal write lock.
  select s.doctor_id, a.portal_user_id into reviewer_id, patient_user_id
    from public.portal_schedule_bookings b
    join public.portal_schedule_slots s on s.id=b.slot_id
    join public.portal_patient_profiles p on p.patient_id=b.patient_id
    join public.portal_accounts a on a.auth_user_id=p.auth_user_id
    where b.id=new.booking_id and b.slot_id=new.slot_id and b.status='booked'
      and b.consent_version='scheduling-preview-v2'
      and p.auth_user_id=new.actor_id;
  if not found then return new; end if;

  update public.portal_assessments a set assigned_doctor_id=reviewer_id, status='assigned'
    from public.portal_schedule_bookings b
    where b.id=new.booking_id and a.id=b.assessment_id and a.patient_id=b.patient_id
      and a.auth_user_id=new.actor_id and a.assigned_doctor_id is null and a.status='submitted'
    returning a.* into assessment;
  if not found then return new; end if;

  -- Use the same assignment record and access scope as the administrator workflow.
  perform nest_private.portal_put('assignments',jsonb_build_object('id','intake-assignment-'||assessment.id,
    'patientId',assessment.patient_id,'professionalId',reviewer_id,'role','doctor','status','active'));
  perform nest_private.portal_put('auditEvents',jsonb_build_object('id','audit-'||gen_random_uuid(),
    'at',now(),'actorId',patient_user_id,'authUserId',new.actor_id,'role','patient',
    'action','assessment.auto-assign','entityType','assessment','entityId',assessment.id,
    'bookingId',new.booking_id,'reviewerId',reviewer_id),true);
  update public.portal_meta set revision=revision+1,updated_at=now() where id=1;
  return new;
end $$;
revoke all on function nest_private.assign_assessment_on_booking() from public, anon, authenticated;

create trigger assign_assessment_on_booking after insert on public.portal_schedule_events
for each row when (new.action='book') execute function nest_private.assign_assessment_on_booking();

create function nest_private.portal_schedule_with_reviewer(p_change jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  schedule jsonb := nest_private.portal_schedule(p_change);
  booked_assessment jsonb;
begin
  if p_change->>'action'='book' then
    select jsonb_build_object('id',a.id,'status',a.status,'assignedDoctorId',a.assigned_doctor_id,'revision',m.revision)
      into booked_assessment from public.portal_assessments a cross join public.portal_meta m
      where a.id=(p_change->>'assessmentId')::uuid and a.auth_user_id=auth.uid() and m.id=1;
    return schedule||jsonb_build_object('bookedAssessment',booked_assessment);
  end if;
  if (nest_private.portal_actor(null)->'user'->>'role') is distinct from 'admin' then
    return schedule;
  end if;

  -- Enrich only the Admin's authorized booking results and compare identities, not display names.
  return jsonb_set(schedule,'{bookings}',(
    select coalesce(jsonb_agg(
      case when reviewer.id is not null and reviewer.id<>s.doctor_id
        then item.data||jsonb_build_object('assessmentReviewerName',reviewer.name)
        else item.data end order by item.position
    ),'[]'::jsonb)
    from jsonb_array_elements(schedule->'bookings') with ordinality item(data,position)
    join public.portal_schedule_bookings b on b.id=(item.data->>'id')::uuid
    join public.portal_schedule_slots s on s.id=b.slot_id
    join public.portal_assessments a on a.id=b.assessment_id
    left join public.portal_users reviewer on reviewer.id=a.assigned_doctor_id
  ));
end $$;
revoke all on function nest_private.portal_schedule_with_reviewer(jsonb) from public, anon, authenticated;
grant execute on function nest_private.portal_schedule_with_reviewer(jsonb) to authenticated;

create or replace function public.portal_schedule(p_change jsonb default null) returns jsonb
language sql security invoker set search_path='' as $$
  select nest_private.portal_schedule_with_reviewer(p_change)
$$;
