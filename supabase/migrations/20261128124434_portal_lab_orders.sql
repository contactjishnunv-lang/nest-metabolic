create table public.portal_lab_orders (
  id uuid primary key,
  booking_id uuid not null references public.portal_schedule_bookings(id),
  test_name text not null check (length(test_name) between 2 and 160),
  instructions text not null check (length(instructions) between 5 and 1500),
  status text not null default 'ordered' check (status in ('ordered','cancelled','result-ready','reviewed')),
  document_id uuid references public.portal_medical_documents(id),
  review_summary text check (length(review_summary) between 10 and 2000),
  follow_up_required boolean,
  created_at timestamptz not null default now(),
  created_by uuid not null,
  reviewed_at timestamptz,
  reviewed_by uuid,
  check ((status in ('result-ready','reviewed')) = (document_id is not null)),
  check ((status='reviewed') = (review_summary is not null and reviewed_at is not null
    and reviewed_by is not null and follow_up_required is not null))
);
create index portal_lab_orders_booking_idx on public.portal_lab_orders(booking_id,created_at desc);
create index portal_lab_orders_document_idx on public.portal_lab_orders(document_id) where document_id is not null;

create table public.portal_lab_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.portal_lab_orders(id),
  actor_id uuid not null,
  action text not null check (action in ('issue','cancel','attach','review')),
  created_at timestamptz not null default now()
);
create index portal_lab_order_events_order_idx on public.portal_lab_order_events(order_id);

create table public.portal_consultation_referrals (
  id uuid primary key,
  booking_id uuid not null references public.portal_schedule_bookings(id),
  specialty text not null check (specialty in ('nutrition','fitness','pharmacy-review')),
  instructions text not null check (length(instructions) between 5 and 1500),
  created_by uuid not null,
  created_at timestamptz not null default now()
);
create index portal_consultation_referrals_booking_idx on public.portal_consultation_referrals(booking_id,created_at desc);

alter table public.portal_lab_orders enable row level security;
alter table public.portal_lab_order_events enable row level security;
alter table public.portal_consultation_referrals enable row level security;
revoke all on public.portal_lab_orders, public.portal_lab_order_events, public.portal_consultation_referrals from public, anon, authenticated;

-- Booking access grants access to the submitted report for this order only.
create function nest_private.can_read_order_report(p_document_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists (
    select 1 from public.portal_lab_orders o
    join public.portal_schedule_bookings b on b.id=o.booking_id
    join public.portal_schedule_slots s on s.id=b.slot_id
    join public.portal_accounts a on a.portal_user_id=s.doctor_id and a.auth_user_id=(select auth.uid())
    join public.portal_users u on u.id=a.portal_user_id
    where o.document_id=p_document_id and o.status in ('result-ready','reviewed')
      and b.status='attended' and a.active and not a.can_switch_demo_roles and u.role='doctor'
  )
$$;
revoke all on function nest_private.can_read_order_report(uuid) from public, anon, authenticated;
grant execute on function nest_private.can_read_order_report(uuid) to authenticated;
create policy ordered_report_visible_to_booked_doctor on public.portal_medical_documents
  for select to authenticated using (nest_private.can_read_order_report(id));

create function nest_private.portal_consultation_orders(p_booking_id uuid, p_change jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor jsonb;
  role_name text;
  booking public.portal_schedule_bookings%rowtype;
  order_row public.portal_lab_orders%rowtype;
  referral_row public.portal_consultation_referrals%rowtype;
  doctor_id text;
  action text := p_change->>'action';
  order_key uuid;
  document_key uuid;
  test_text text := btrim(p_change->>'testName', E' \t\n\r');
  instruction_text text := btrim(p_change->>'instructions', E' \t\n\r');
  specialty_name text := p_change->>'specialty';
  summary_text text := btrim(p_change->>'summary', E' \t\n\r');
  needs_follow_up boolean;
  changed_order uuid;
begin
  if p_change is not null then
    perform 1 from public.portal_meta where id=1 for update;
  end if;
  actor := nest_private.portal_actor(null)->'user';
  role_name := actor->>'role';
  select * into booking from public.portal_schedule_bookings where id=p_booking_id;
  select s.doctor_id into doctor_id from public.portal_schedule_slots s where s.id=booking.slot_id;
  perform nest_private.portal_assert(booking.id is not null and not exists (
    select 1 from public.portal_accounts where auth_user_id=auth.uid() and can_switch_demo_roles
  ) and (
    (role_name='doctor' and doctor_id=actor->>'id')
    or (role_name='patient' and booking.patient_id=actor->>'patientId' and exists (
      select 1 from public.portal_patient_profiles where patient_id=booking.patient_id and auth_user_id=auth.uid()
    ))
  ), 'You cannot access these consultation orders');
  perform nest_private.portal_assert(booking.status='attended' and exists(
    select 1 from public.portal_consultation_notes where booking_id=p_booking_id and signed_at is not null
  ), 'Orders are available after the consultation note is signed');

  if p_change is not null then
    if jsonb_typeof(p_change) is distinct from 'object' or length(p_change::text)>6000 then
      raise exception 'Invalid consultation order request' using errcode='22023';
    end if;
    if action='refer' then
      perform nest_private.portal_assert(role_name='doctor','Only the consultation doctor can create referrals');
      order_key := (p_change->>'requestId')::uuid;
      if order_key is null or specialty_name is null or specialty_name not in ('nutrition','fitness','pharmacy-review')
        or jsonb_typeof(p_change->'instructions') is distinct from 'string' or length(instruction_text) not between 5 and 1500 then
        raise exception 'Choose a referral service and enter instructions' using errcode='22023';
      end if;
      insert into public.portal_consultation_referrals(id,booking_id,specialty,instructions,created_by)
        values(order_key,p_booking_id,specialty_name,instruction_text,auth.uid()) on conflict(id) do nothing;
      select * into referral_row from public.portal_consultation_referrals where id=order_key;
      if referral_row.booking_id is distinct from p_booking_id or referral_row.specialty is distinct from specialty_name
        or referral_row.instructions is distinct from instruction_text then
        raise exception 'This referral request was already used' using errcode='P0001';
      end if;
    elsif action='issue' then
      perform nest_private.portal_assert(role_name='doctor','Only the consultation doctor can issue lab orders');
      order_key := (p_change->>'requestId')::uuid;
      if order_key is null
        or jsonb_typeof(p_change->'testName') is distinct from 'string' or length(test_text) not between 2 and 160
        or jsonb_typeof(p_change->'instructions') is distinct from 'string' or length(instruction_text) not between 5 and 1500 then
        raise exception 'Enter the test name and instructions' using errcode='22023';
      end if;
      insert into public.portal_lab_orders(id,booking_id,test_name,instructions,created_by)
        values(order_key,p_booking_id,test_text,instruction_text,auth.uid())
        on conflict(id) do nothing returning id into changed_order;
      select * into order_row from public.portal_lab_orders where id=order_key;
      if order_row.booking_id is distinct from p_booking_id or order_row.test_name is distinct from test_text
        or order_row.instructions is distinct from instruction_text then
        raise exception 'This lab order request was already used' using errcode='P0001';
      end if;
    elsif action in ('cancel','attach','review') then
      select * into order_row from public.portal_lab_orders where id=(p_change->>'orderId')::uuid and booking_id=p_booking_id;
      perform nest_private.portal_assert(order_row.id is not null,'This lab order is unavailable');
      if action='attach' then
        perform nest_private.portal_assert(role_name='patient','Only the patient can submit the result');
        document_key := (p_change->>'documentId')::uuid;
        perform nest_private.portal_assert(exists (
          select 1 from public.portal_medical_documents where id=document_key and assessment_id=booking.assessment_id
            and uploader_id=auth.uid() and kind='lab-report'
        ),'Choose your lab report from this assessment');
        if order_row.document_id is distinct from document_key then
          if order_row.status<>'ordered' then
            raise exception 'This order no longer accepts a result' using errcode='P0001';
          end if;
          if not exists(select 1 from public.portal_accounts where portal_user_id=doctor_id and active and not can_switch_demo_roles) then
            raise exception 'The ordering doctor is unavailable. Contact the care team' using errcode='P0001';
          end if;
          update public.portal_lab_orders set document_id=document_key,status='result-ready'
            where id=order_row.id returning id into changed_order;
        end if;
      elsif action='cancel' then
        perform nest_private.portal_assert(role_name='doctor','Only the consultation doctor can cancel an order');
        if order_row.status not in ('ordered','cancelled') then
          raise exception 'This order already has a submitted result' using errcode='P0001';
        end if;
        update public.portal_lab_orders set status='cancelled'
          where id=order_row.id and status='ordered' returning id into changed_order;
      else
        perform nest_private.portal_assert(role_name='doctor','Only the consultation doctor can review the result');
        if jsonb_typeof(p_change->'summary') is distinct from 'string' or length(summary_text) not between 10 and 2000
          or jsonb_typeof(p_change->'followUpRequired') is distinct from 'boolean' then
          raise exception 'Enter a result summary and a follow-up decision' using errcode='22023';
        end if;
        needs_follow_up := (p_change->>'followUpRequired')::boolean;
        if order_row.status='result-ready' then
          update public.portal_lab_orders set status='reviewed',review_summary=summary_text,follow_up_required=needs_follow_up,
            reviewed_at=now(),reviewed_by=auth.uid() where id=order_row.id returning id into changed_order;
        elsif order_row.status<>'reviewed' or order_row.review_summary is distinct from summary_text
          or order_row.follow_up_required is distinct from needs_follow_up then
          raise exception 'This order cannot be reviewed in its current state' using errcode='P0001';
        end if;
      end if;
    else
      raise exception 'Unsupported consultation order action' using errcode='22023';
    end if;
    if changed_order is not null then
      insert into public.portal_lab_order_events(order_id,actor_id,action) values(changed_order,auth.uid(),action);
    end if;
  end if;

  return jsonb_build_object(
    'assessmentId',booking.assessment_id,
    'orders',coalesce((select jsonb_agg(jsonb_build_object(
      'id',o.id,'testName',o.test_name,'instructions',o.instructions,'status',o.status,'documentId',o.document_id,
      'summary',o.review_summary,'followUpRequired',o.follow_up_required
    ) order by o.created_at desc,o.id) from public.portal_lab_orders o where o.booking_id=p_booking_id),'[]'::jsonb),
    'referrals',coalesce((select jsonb_agg(jsonb_build_object(
      'id',r.id,'specialty',r.specialty,'instructions',r.instructions
    ) order by r.created_at desc,r.id) from public.portal_consultation_referrals r where r.booking_id=p_booking_id),'[]'::jsonb)
  );
end
$$;
revoke all on function nest_private.portal_consultation_orders(uuid,jsonb) from public, anon, authenticated;
grant execute on function nest_private.portal_consultation_orders(uuid,jsonb) to authenticated;

create function public.portal_consultation_orders(p_booking_id uuid,p_change jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
  select nest_private.portal_consultation_orders(p_booking_id,p_change)
$$;
revoke all on function public.portal_consultation_orders(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.portal_consultation_orders(uuid,jsonb) to authenticated;
