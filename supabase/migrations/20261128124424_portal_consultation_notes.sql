create table public.portal_consultation_notes (
  booking_id uuid primary key references public.portal_schedule_bookings(id),
  clinical_note text not null check (length(clinical_note) between 10 and 4000),
  patient_summary text not null check (length(patient_summary) between 10 and 2000),
  follow_up_date date,
  follow_up_instructions text check (length(follow_up_instructions) between 10 and 1000),
  revision integer not null check (revision>0),
  updated_at timestamptz not null default now(),
  signed_at timestamptz,
  signed_by uuid references auth.users(id) on delete restrict,
  check ((follow_up_date is null) = (follow_up_instructions is null)),
  check ((signed_at is null) = (signed_by is null))
);

create table public.portal_consultation_note_events (
  booking_id uuid not null references public.portal_consultation_notes(booking_id),
  revision integer not null,
  actor_id uuid not null,
  action text not null check (action in ('saved','signed')),
  created_at timestamptz not null default now(),
  primary key (booking_id,revision)
);

alter table public.portal_consultation_notes enable row level security;
alter table public.portal_consultation_note_events enable row level security;
revoke all on public.portal_consultation_notes, public.portal_consultation_note_events from public, anon, authenticated;

create function nest_private.portal_consultation_note(p_booking_id uuid, p_change jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor jsonb;
  role_name text;
  booking public.portal_schedule_bookings%rowtype;
  note public.portal_consultation_notes%rowtype;
  doctor_id text;
  action text := p_change->>'action';
  expected_revision integer;
  clinical_text text;
  patient_text text;
  follow_up jsonb := p_change->'followUp';
  follow_up_day date;
  follow_up_text text;
  result jsonb;
begin
  -- Use the same write lock as scheduling and staff revocation.
  if p_change is not null then
    perform 1 from public.portal_meta where id=1 for update;
  end if;
  actor := nest_private.portal_actor(null)->'user';
  role_name := actor->>'role';
  select * into booking from public.portal_schedule_bookings where id=p_booking_id;
  select slot.doctor_id into doctor_id from public.portal_schedule_slots slot where slot.id=booking.slot_id;
  perform nest_private.portal_assert(booking.id is not null and not exists (
    select 1 from public.portal_accounts where auth_user_id=auth.uid() and can_switch_demo_roles
  ) and (
    (role_name='doctor' and doctor_id=actor->>'id')
    or (role_name='patient' and booking.patient_id=actor->>'patientId' and exists (
      select 1 from public.portal_patient_profiles
      where patient_id=booking.patient_id and auth_user_id=auth.uid()
    ))
  ), 'You cannot access this consultation');

  select * into note from public.portal_consultation_notes where booking_id=p_booking_id;
  if p_change is not null then
    perform nest_private.portal_assert(role_name='doctor','Only the consultation doctor can write notes');
    if booking.status<>'attended' then
      raise exception 'Mark the appointment attended before writing a consultation note' using errcode='P0001';
    end if;
    if jsonb_typeof(p_change) is distinct from 'object' or length(p_change::text)>12000
      or jsonb_typeof(p_change->'revision') is distinct from 'number'
      or (p_change->>'revision') !~ '^[0-9]{1,10}$'
      or (p_change->>'revision')::numeric>2147483646 then
      raise exception 'Invalid consultation note revision' using errcode='22023';
    end if;
    expected_revision := (p_change->>'revision')::integer;
    if note.signed_at is not null then
      -- A retry after a successful signature returns the same release.
      if action is distinct from 'sign' or expected_revision is distinct from note.revision-1
        or note.signed_by is distinct from auth.uid() then
        raise exception 'Signed consultation notes cannot be edited' using errcode='P0001';
      end if;
    else
      if expected_revision<>coalesce(note.revision,0) then
        raise exception 'This draft changed elsewhere. Reload it before saving or signing' using errcode='P0001';
      end if;

      if action='save' then
        clinical_text := btrim(p_change->>'clinicalNote', E' \t\n\r');
        patient_text := btrim(p_change->>'patientSummary', E' \t\n\r');
        if jsonb_typeof(p_change->'clinicalNote') is distinct from 'string' or length(clinical_text) not between 10 and 4000
          or jsonb_typeof(p_change->'patientSummary') is distinct from 'string' or length(patient_text) not between 10 and 2000 then
          raise exception 'Enter a clinical note and a separate patient summary' using errcode='22023';
        end if;
        if follow_up is distinct from 'null'::jsonb then
          follow_up_text := btrim(follow_up->>'instructions', E' \t\n\r');
          if jsonb_typeof(follow_up) is distinct from 'object'
            or (follow_up->>'date') is null or (follow_up->>'date') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
            or jsonb_typeof(follow_up->'instructions') is distinct from 'string'
            or length(follow_up_text) not between 10 and 1000 then
            raise exception 'Enter a follow-up date and instructions' using errcode='22023';
          end if;
          follow_up_day := (follow_up->>'date')::date;
          if follow_up_day<=(booking.starts_at at time zone 'Asia/Kolkata')::date then
            raise exception 'Choose a follow-up date after the appointment date' using errcode='22023';
          end if;
        end if;
        insert into public.portal_consultation_notes(booking_id,clinical_note,patient_summary,follow_up_date,follow_up_instructions,revision)
        values(p_booking_id,clinical_text,patient_text,follow_up_day,follow_up_text,expected_revision+1)
        on conflict(booking_id) do update set clinical_note=excluded.clinical_note, patient_summary=excluded.patient_summary,
          follow_up_date=excluded.follow_up_date, follow_up_instructions=excluded.follow_up_instructions,
          revision=excluded.revision, updated_at=now()
        returning * into note;
        insert into public.portal_consultation_note_events(booking_id,revision,actor_id,action)
        values(p_booking_id,note.revision,auth.uid(),'saved');
      elsif action='sign' then
        if note.booking_id is null then
          raise exception 'Save the draft before signing' using errcode='P0001';
        end if;
        update public.portal_consultation_notes
          set signed_at=now(),signed_by=auth.uid(),updated_at=now(),revision=revision+1
        where booking_id=p_booking_id returning * into note;
        insert into public.portal_consultation_note_events(booking_id,revision,actor_id,action)
        values(p_booking_id,note.revision,auth.uid(),'signed');
      else
        raise exception 'Unsupported consultation note action' using errcode='22023';
      end if;
    end if;
  end if;

  if note.booking_id is null or (role_name='patient' and note.signed_at is null) then return null; end if;
  result := jsonb_build_object('patientSummary',note.patient_summary,'signedAt',note.signed_at,
    'followUp',case when note.follow_up_date is not null then
      jsonb_build_object('date',note.follow_up_date,'instructions',note.follow_up_instructions) end);
  if role_name='doctor' then
    result := result||jsonb_build_object('revision',note.revision,'clinicalNote',note.clinical_note);
  end if;
  return result;
end
$$;
revoke all on function nest_private.portal_consultation_note(uuid,jsonb) from public, anon, authenticated;
grant execute on function nest_private.portal_consultation_note(uuid,jsonb) to authenticated;

create function public.portal_consultation_note(p_booking_id uuid, p_change jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
  select nest_private.portal_consultation_note(p_booking_id,p_change)
$$;
revoke all on function public.portal_consultation_note(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.portal_consultation_note(uuid,jsonb) to authenticated;
