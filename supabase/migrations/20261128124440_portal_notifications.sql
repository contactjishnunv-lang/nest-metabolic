create table public.portal_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  booking_id uuid not null references public.portal_schedule_bookings(id),
  event_kind text not null check (event_kind in (
    'appointment-booked','appointment-cancelled','consultation-summary','lab-report-submitted','lab-review-published'
  )),
  source_id uuid not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (recipient_id,event_kind,source_id)
);
create index portal_notifications_inbox_idx on public.portal_notifications
  (recipient_id,(read_at is null) desc,created_at desc,id desc);
create index portal_notifications_unread_idx on public.portal_notifications(recipient_id) where read_at is null;
create index portal_notifications_booking_idx on public.portal_notifications(booking_id);

alter table public.portal_notifications enable row level security;
revoke all on public.portal_notifications from public, anon, authenticated;

create function nest_private.record_portal_notification()
returns trigger language plpgsql security definer set search_path='' as $$
declare
  notification_kind text;
  target_booking uuid;
  event_source uuid;
  notify_patient boolean := false;
  notify_doctor boolean := false;
begin
  if tg_table_name='portal_schedule_events' and new.action in ('book','cancel') then
    target_booking := new.booking_id;
    event_source := new.id;
    notification_kind := case when new.action='book' then 'appointment-booked' else 'appointment-cancelled' end;
    notify_patient := true;
    notify_doctor := true;
  elsif tg_table_name='portal_consultation_note_events' and new.action='signed' then
    target_booking := new.booking_id;
    event_source := new.booking_id;
    notification_kind := 'consultation-summary';
    notify_patient := true;
  elsif tg_table_name='portal_lab_order_events' and new.action in ('attach','review') then
    select booking_id into target_booking from public.portal_lab_orders where id=new.order_id;
    event_source := new.id;
    notification_kind := case when new.action='attach' then 'lab-report-submitted' else 'lab-review-published' end;
    notify_doctor := new.action='attach';
    notify_patient := new.action='review';
  else
    return new;
  end if;

  insert into public.portal_notifications(recipient_id,booking_id,event_kind,source_id)
  select a.auth_user_id,b.id,notification_kind,event_source
  from public.portal_schedule_bookings b
  join public.portal_schedule_slots s on s.id=b.slot_id
  join public.portal_patient_profiles p on p.patient_id=b.patient_id
  join public.portal_accounts a on a.active and not a.can_switch_demo_roles
  join public.portal_users u on u.id=a.portal_user_id
  where b.id=target_booking and (
    (notify_patient and a.auth_user_id=p.auth_user_id and u.role='patient' and u.patient_id=b.patient_id)
    or (notify_doctor and a.portal_user_id=s.doctor_id and u.role='doctor')
  )
  on conflict do nothing;
  return new;
end
$$;
revoke all on function nest_private.record_portal_notification() from public, anon, authenticated;

create trigger notify_appointment_change after insert on public.portal_schedule_events
  for each row when (new.action in ('book','cancel')) execute function nest_private.record_portal_notification();
create trigger notify_consultation_summary after insert on public.portal_consultation_note_events
  for each row when (new.action='signed') execute function nest_private.record_portal_notification();
create trigger notify_lab_result_change after insert on public.portal_lab_order_events
  for each row when (new.action in ('attach','review')) execute function nest_private.record_portal_notification();

create function nest_private.portal_notification_inbox(p_read_id uuid,p_read_all boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  recipient uuid := auth.uid();
begin
  if recipient is null then
    raise exception 'Authentication required' using errcode='28000';
  end if;
  perform nest_private.portal_assert(exists (
    select 1 from public.portal_accounts a join public.portal_users u on u.id=a.portal_user_id
    where a.auth_user_id=recipient and a.active and not a.can_switch_demo_roles and u.role in ('patient','doctor')
  ), 'Notifications are unavailable for this account');

  if p_read_id is not null and p_read_all then
    raise exception 'Choose one notification action' using errcode='22023';
  elsif p_read_id is not null then
    update public.portal_notifications set read_at=coalesce(read_at,now())
    where recipient_id=recipient and id=p_read_id;
    if not found then
      raise exception 'Notification not found' using errcode='P0002';
    end if;
  elsif p_read_all then
    update public.portal_notifications set read_at=now() where recipient_id=recipient and read_at is null;
  end if;

  return jsonb_build_object(
    'unreadCount',(select count(*) from public.portal_notifications where recipient_id=recipient and read_at is null),
    'notifications',coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',item.id,'bookingId',item.booking_id,'kind',item.event_kind,
        'createdAt',item.created_at,'readAt',item.read_at
      ) order by (item.read_at is null) desc,item.created_at desc,item.id desc)
      from (
        select id,booking_id,event_kind,created_at,read_at
        from public.portal_notifications where recipient_id=recipient
        order by (read_at is null) desc,created_at desc,id desc limit 30
      ) item
    ),'[]'::jsonb)
  );
end
$$;
revoke all on function nest_private.portal_notification_inbox(uuid,boolean) from public, anon, authenticated;
grant execute on function nest_private.portal_notification_inbox(uuid,boolean) to authenticated;

create function public.portal_notification_inbox(p_read_id uuid default null,p_read_all boolean default false)
returns jsonb language sql security invoker set search_path='' as $$
  select nest_private.portal_notification_inbox(p_read_id,p_read_all)
$$;
revoke all on function public.portal_notification_inbox(uuid,boolean) from public, anon, authenticated;
grant execute on function public.portal_notification_inbox(uuid,boolean) to authenticated;
