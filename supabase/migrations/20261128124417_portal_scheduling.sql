create table public.portal_schedule_slots (
  id uuid primary key default gen_random_uuid(),
  doctor_id text not null references public.portal_users(id),
  starts_at timestamptz not null,
  withdrawn_at timestamptz,
  unique (doctor_id, starts_at),
  unique (id, starts_at),
  check (starts_at = date_bin(interval '30 minutes', starts_at, timestamptz '2000-01-01 00:00:00+00'))
);
create index portal_schedule_slots_upcoming_idx on public.portal_schedule_slots(starts_at) where withdrawn_at is null;

create table public.portal_schedule_bookings (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null,
  starts_at timestamptz not null,
  patient_id text not null references public.portal_patient_profiles(patient_id),
  assessment_id uuid not null references public.portal_assessments(id),
  request_id uuid not null,
  status text not null default 'booked' check (status in ('booked','cancelled','attended','no-show')),
  consent_version text not null default 'scheduling-preview-v1',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (patient_id, request_id),
  foreign key (slot_id, starts_at) references public.portal_schedule_slots(id, starts_at)
);
create unique index portal_schedule_bookings_active_slot_idx on public.portal_schedule_bookings(slot_id) where status='booked';
create unique index portal_schedule_bookings_active_patient_idx on public.portal_schedule_bookings(patient_id, starts_at) where status='booked';
create index portal_schedule_bookings_patient_idx on public.portal_schedule_bookings(patient_id, starts_at desc);
create index portal_schedule_bookings_slot_idx on public.portal_schedule_bookings(slot_id);
create index portal_schedule_bookings_assessment_idx on public.portal_schedule_bookings(assessment_id);

create table public.portal_schedule_events (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references public.portal_schedule_slots(id),
  booking_id uuid references public.portal_schedule_bookings(id),
  actor_id uuid not null,
  action text not null check (action in ('publish','withdraw','book','cancel','attended','no-show')),
  created_at timestamptz not null default now()
);
create index portal_schedule_events_slot_idx on public.portal_schedule_events(slot_id);
create index portal_schedule_events_booking_idx on public.portal_schedule_events(booking_id);

alter table public.portal_schedule_slots enable row level security;
alter table public.portal_schedule_bookings enable row level security;
alter table public.portal_schedule_events enable row level security;
revoke all on public.portal_schedule_slots, public.portal_schedule_bookings, public.portal_schedule_events from public, anon, authenticated;

create function nest_private.portal_schedule(p_change jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor jsonb;
  role_name text;
  user_id text;
  patient text;
  action text := p_change->>'action';
  requested_at timestamptz;
  request_key uuid;
  assessment_key uuid;
  slot public.portal_schedule_slots%rowtype;
  booking public.portal_schedule_bookings%rowtype;
  event_slot uuid;
  event_booking uuid;
begin
  -- Coordinate the appointment write with the staff revocation transaction.
  if p_change is not null then
    perform 1 from public.portal_meta where id=1 for update;
  end if;
  actor := nest_private.portal_actor(null)->'user';
  role_name := actor->>'role';
  user_id := actor->>'id';
  patient := actor->>'patientId';
  perform nest_private.portal_assert(role_name in ('patient','doctor','admin') and not exists (
    select 1 from public.portal_accounts where auth_user_id=auth.uid() and can_switch_demo_roles
  ), 'Scheduling is available to authorized patient, doctor, and administrator accounts');

  if p_change is not null then
    if jsonb_typeof(p_change) is distinct from 'object' or length(p_change::text)>1500 then
      raise exception 'Invalid scheduling request' using errcode='22023';
    end if;

    case action
    when 'publish' then
      perform nest_private.portal_assert(role_name='doctor','Only doctors can publish their availability');
      requested_at := (p_change->>'startsAt')::timestamptz;
      if requested_at is null or requested_at<=now() or requested_at>now()+interval '90 days'
        or requested_at<>date_bin(interval '30 minutes',requested_at,timestamptz '2000-01-01 00:00:00+00') then
        raise exception 'Choose a future half-hour slot within 90 days' using errcode='22023';
      end if;
      insert into public.portal_schedule_slots(doctor_id,starts_at) values(user_id,requested_at)
      on conflict(doctor_id,starts_at) do update set withdrawn_at=null
        where portal_schedule_slots.withdrawn_at is not null returning id into event_slot;
    when 'withdraw' then
      select * into slot from public.portal_schedule_slots where id=(p_change->>'slotId')::uuid;
      perform nest_private.portal_assert(role_name='doctor' and slot.doctor_id=user_id,'You cannot withdraw this slot');
      if exists(select 1 from public.portal_schedule_bookings where slot_id=slot.id and status='booked') then
        raise exception 'Cancel the booking before withdrawing its slot' using errcode='P0001';
      end if;
      update public.portal_schedule_slots set withdrawn_at=now()
      where id=slot.id and withdrawn_at is null and starts_at>now() returning id into event_slot;
    when 'book' then
      perform nest_private.portal_assert(role_name='patient' and exists(
        select 1 from public.portal_patient_profiles where patient_id=patient and auth_user_id=auth.uid()
      ),'Complete your patient profile to book a visit');
      request_key := (p_change->>'requestId')::uuid;
      assessment_key := (p_change->>'assessmentId')::uuid;
      if request_key is null or p_change->'consent' is distinct from 'true'::jsonb then
        raise exception 'Accept the scheduling notice before booking' using errcode='22023';
      end if;
      perform nest_private.portal_assert(exists (
        select 1 from public.portal_assessments
        where id=assessment_key and patient_id=patient and auth_user_id=auth.uid()
      ),'Select an assessment you submitted to book a visit');
      select * into booking from public.portal_schedule_bookings where patient_id=patient and request_id=request_key;
      if found then
        if booking.slot_id is distinct from (p_change->>'slotId')::uuid or booking.assessment_id is distinct from assessment_key then
          raise exception 'The request already belongs to another booking' using errcode='P0001';
        end if;
      else
        select * into slot from public.portal_schedule_slots where id=(p_change->>'slotId')::uuid
          and withdrawn_at is null and starts_at>now();
        if not found or not exists (
          select 1 from public.portal_accounts where portal_user_id=slot.doctor_id and active and not can_switch_demo_roles
        ) or exists (
          select 1 from public.portal_schedule_bookings
          where status='booked' and (slot_id=slot.id or (patient_id=patient and starts_at=slot.starts_at))
        ) then
          raise exception 'This slot or time is no longer available' using errcode='P0001';
        end if;
        insert into public.portal_schedule_bookings(slot_id,starts_at,patient_id,assessment_id,request_id)
        values(slot.id,slot.starts_at,patient,assessment_key,request_key) returning id into event_booking;
        event_slot := slot.id;
      end if;
    when 'cancel', 'attended', 'no-show' then
      select * into booking from public.portal_schedule_bookings where id=(p_change->>'bookingId')::uuid;
      select * into slot from public.portal_schedule_slots where id=booking.slot_id;
      if action='cancel' then
        perform nest_private.portal_assert(booking.id is not null and (
          role_name='admin' or (role_name='doctor' and slot.doctor_id=user_id)
          or (role_name='patient' and booking.patient_id=patient)
        ),'You cannot cancel this booking');
        if booking.status='booked' and booking.starts_at<=now() then
          raise exception 'An appointment that has started cannot be cancelled here' using errcode='P0001';
        end if;
      else
        perform nest_private.portal_assert(role_name='doctor' and slot.doctor_id=user_id,'Only the booked doctor can record attendance');
        if booking.starts_at+interval '30 minutes'>now() then
          raise exception 'Record attendance after the appointment ends' using errcode='P0001';
        end if;
      end if;
      update public.portal_schedule_bookings
      set status=case when action='cancel' then 'cancelled' else action end, updated_at=now()
      where id=booking.id and status='booked' returning id,slot_id into event_booking,event_slot;
      if event_booking is null and booking.status<>(case when action='cancel' then 'cancelled' else action end) then
        raise exception 'The appointment status has changed' using errcode='P0001';
      end if;
    else
      raise exception 'Unsupported scheduling action' using errcode='22023';
    end case;

    if event_slot is not null then
      insert into public.portal_schedule_events(slot_id,booking_id,actor_id,action)
      values(event_slot,event_booking,auth.uid(),action);
    end if;
  end if;

  return jsonb_build_object(
    'asOf', now(),
    'slots', (
      select coalesce(jsonb_agg(to_jsonb(item) order by item."startsAt"),'[]'::jsonb)
      from (
        select s.id, s.starts_at as "startsAt", d.name as "doctorName",
          case when occupied.id is null then 'available' else 'booked' end as status
        from public.portal_schedule_slots s
        join public.portal_users d on d.id=s.doctor_id
        left join public.portal_schedule_bookings occupied on occupied.slot_id=s.id and occupied.status='booked'
        where s.starts_at>now() and s.withdrawn_at is null
          and ((role_name='doctor' and s.doctor_id=user_id) or
            (role_name='patient' and occupied.id is null and exists(
              select 1 from public.portal_accounts a where a.portal_user_id=s.doctor_id and a.active and not a.can_switch_demo_roles
            )))
        order by s.starts_at, s.id limit 100
      ) item
    ),
    'bookings', (
      select coalesce(jsonb_agg(to_jsonb(item) order by item."startsAt" desc),'[]'::jsonb)
      from (
        select b.id, b.starts_at as "startsAt", b.status, d.name as "doctorName",
          p.full_name as "patientName", b.assessment_id as "assessmentId"
        from public.portal_schedule_bookings b
        join public.portal_schedule_slots s on s.id=b.slot_id
        join public.portal_users d on d.id=s.doctor_id
        join public.portal_patient_profiles p on p.patient_id=b.patient_id
        where (role_name='patient' and b.patient_id=patient)
          or (role_name='doctor' and s.doctor_id=user_id) or role_name='admin'
        order by b.starts_at desc, b.id limit 100
      ) item
    )
  );
end
$$;
revoke all on function nest_private.portal_schedule(jsonb) from public, anon, authenticated;
grant execute on function nest_private.portal_schedule(jsonb) to authenticated;

create function public.portal_schedule(p_change jsonb default null) returns jsonb
language sql security invoker set search_path = '' as $$
  select nest_private.portal_schedule(p_change)
$$;
revoke all on function public.portal_schedule(jsonb) from public, anon, authenticated;
grant execute on function public.portal_schedule(jsonb) to authenticated;
