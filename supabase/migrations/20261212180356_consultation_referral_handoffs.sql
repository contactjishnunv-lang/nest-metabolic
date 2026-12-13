alter table public.portal_consultation_referrals
  add column shared_with_provider boolean not null default false,
  add column assigned_to text references public.portal_users(id),
  add column acknowledged_at timestamptz,
  add constraint referral_acknowledgment_requires_assignment
    check (acknowledged_at is null or assigned_to is not null);

create index portal_consultation_referrals_assigned_idx
  on public.portal_consultation_referrals(assigned_to) where assigned_to is not null;

create table nest_private.portal_referral_handoff_events (
  id bigint generated always as identity primary key,
  referral_id uuid not null references public.portal_consultation_referrals(id),
  actor_id uuid not null,
  assigned_to text not null,
  action text not null check (action in ('assign', 'acknowledge')),
  created_at timestamptz not null default now()
);
create index portal_referral_handoff_events_referral_idx
  on nest_private.portal_referral_handoff_events(referral_id);
alter table nest_private.portal_referral_handoff_events enable row level security;
revoke all on nest_private.portal_referral_handoff_events from public, anon, authenticated;

-- Keep older patient-facing recommendations private unless the booking doctor opts in.
create function nest_private.portal_consultation_orders_with_handoffs(p_booking_id uuid,p_change jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  result jsonb := nest_private.portal_consultation_orders(p_booking_id,p_change);
begin
  if p_change->>'action'='refer' and p_change->'shareWithProvider'='true'::jsonb then
    update public.portal_consultation_referrals set shared_with_provider=true
    where id=(p_change->>'requestId')::uuid and booking_id=p_booking_id and not shared_with_provider;
  end if;
  return result;
end
$$;

revoke all on function nest_private.portal_consultation_orders_with_handoffs(uuid,jsonb)
  from public, anon, authenticated;
grant execute on function nest_private.portal_consultation_orders_with_handoffs(uuid,jsonb) to authenticated;

create or replace function public.portal_consultation_orders(p_booking_id uuid,p_change jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
  select nest_private.portal_consultation_orders_with_handoffs(p_booking_id,p_change)
$$;

create function nest_private.portal_referral_handoffs(p_change jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor jsonb := nest_private.portal_actor(null)->'user';
  actor_id uuid := auth.uid();
  role_name text := actor->>'role';
  user_key text := actor->>'id';
  patient_key text;
  role_for_specialty constant jsonb :=
    '{"nutrition":"nutritionist","fitness":"fitness-trainer","pharmacy-review":"clinical-pharmacist"}';
  action_name text := p_change->>'action';
  referral_key uuid;
  referral public.portal_consultation_referrals%rowtype;
  provider_key text := p_change->>'providerId';
  changed boolean := false;
begin
  perform nest_private.portal_assert(
    role_name in ('admin','patient','nutritionist','fitness-trainer','clinical-pharmacist')
    and exists (select 1 from public.portal_accounts where auth_user_id=actor_id and active and not can_switch_demo_roles),
    'You cannot access referral handoffs'
  );
  if role_name='patient' then
    select patient_id into patient_key from public.portal_patient_profiles where auth_user_id=actor_id;
  end if;

  if p_change is not null then
    if jsonb_typeof(p_change) is distinct from 'object' or length(p_change::text)>1000
      or action_name is null or action_name not in ('assign','acknowledge')
      or jsonb_typeof(p_change->'referralId') is distinct from 'string' then
      raise exception 'Invalid referral handoff request' using errcode='22023';
    end if;
    perform nest_private.portal_assert(
      (action_name='assign' and role_name='admin')
      or (action_name='acknowledge' and role_name in ('nutritionist','fitness-trainer','clinical-pharmacist')),
      'You cannot change this referral handoff'
    );
    referral_key := (p_change->>'referralId')::uuid;
    select * into referral from public.portal_consultation_referrals where id=referral_key and shared_with_provider for update;
    perform nest_private.portal_assert(referral.id is not null and (
      role_name='admin' or (referral.assigned_to=user_key and role_for_specialty->>referral.specialty=role_name)
    ), 'You cannot change this referral handoff');

    if action_name='assign' then
      perform nest_private.portal_assert(exists (
        select 1 from public.portal_users u join public.portal_accounts a on a.portal_user_id=u.id
        where u.id=provider_key and u.role=role_for_specialty->>referral.specialty and a.active and not a.can_switch_demo_roles
      ), 'Choose an active professional in the referral specialty');
      if referral.assigned_to is distinct from provider_key then
        if referral.acknowledged_at is not null or referral.assigned_to is distinct from p_change->>'previousProviderId' then
          raise exception 'This referral has changed. Refresh referrals before trying again.' using errcode='P0001';
        end if;
        update public.portal_consultation_referrals set assigned_to=provider_key where id=referral.id;
        changed := true;
      end if;
    elsif referral.acknowledged_at is null then
      provider_key := user_key;
      update public.portal_consultation_referrals set acknowledged_at=now() where id=referral.id;
      changed := true;
    end if;

    if changed then
      insert into nest_private.portal_referral_handoff_events(referral_id,actor_id,assigned_to,action)
      values (referral.id,actor_id,provider_key,action_name);
    end if;
  end if;

  return jsonb_build_object(
    'referrals',coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',r.id, 'specialty',r.specialty, 'createdAt',r.created_at,
        'status',case when r.acknowledged_at is not null then 'Acknowledged'
          when r.assigned_to is not null then 'Assigned' else 'Awaiting assignment' end,
        'patientName',case when role_name<>'patient' then p.full_name end,
        'instructions',case when role_name<>'admin' then r.instructions end,
        'providerId',case when role_name='admin' then r.assigned_to end,
        'providerName',case when role_name='admin' then u.data->>'name' end
      ) order by r.created_at desc,r.id)
      from public.portal_consultation_referrals r
      join public.portal_schedule_bookings b on b.id=r.booking_id
      join public.portal_patient_profiles p on p.patient_id=b.patient_id
      left join public.portal_users u on u.id=r.assigned_to
      where r.shared_with_provider and (role_name='admin' or b.patient_id=patient_key
        or (r.assigned_to=user_key and role_for_specialty->>r.specialty=role_name))
    ),'[]'::jsonb),
    'professionals',coalesce((
      select jsonb_agg(jsonb_build_object('id',u.id,'name',u.data->>'name','role',u.role)
        order by u.data->>'name',u.id)
      from public.portal_users u
      where role_name='admin' and u.role in ('nutritionist','fitness-trainer','clinical-pharmacist')
        and exists (select 1 from public.portal_accounts a where a.portal_user_id=u.id and a.active and not a.can_switch_demo_roles)
    ),'[]'::jsonb)
  );
end
$$;

create function public.portal_referral_handoffs(p_change jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
  select nest_private.portal_referral_handoffs(p_change)
$$;

revoke all on function nest_private.portal_referral_handoffs(jsonb), public.portal_referral_handoffs(jsonb)
  from public, anon, authenticated;
grant execute on function nest_private.portal_referral_handoffs(jsonb), public.portal_referral_handoffs(jsonb)
  to authenticated;
