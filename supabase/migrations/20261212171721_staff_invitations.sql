create table nest_private.staff_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null,
  role text not null check (role in ('doctor','clinical-pharmacist','nutritionist','fitness-trainer')),
  reason text not null,
  created_by uuid not null references auth.users(id),
  auth_user_id uuid references auth.users(id) on delete set null,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  state text not null default 'pending' check (state in ('pending','accepted','cancelled','expired'))
);
alter table nest_private.staff_invitations enable row level security;
revoke all on nest_private.staff_invitations from public, anon, authenticated, service_role;
create unique index staff_invitations_pending_email on nest_private.staff_invitations(email) where state='pending';
create unique index staff_invitations_pending_user on nest_private.staff_invitations(auth_user_id) where state='pending';

create function nest_private.portal_staff_invitations(change jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  actor jsonb;
  action text := change->>'action';
  invite_email text := lower(trim(change->>'email'));
  invite_name text := trim(change->>'name');
  invite_role text := change->>'role';
  invite_reason text := trim(change->>'reason');
  invite_id uuid;
begin
  if change is not null then
    perform 1 from public.portal_meta where id=1 for update;
  end if;
  actor := nest_private.portal_actor(null);
  perform nest_private.portal_assert(actor->>'role'='admin' and not (actor->>'canSwitchDemoRoles')::boolean,
    'Staff invitations require an authorized administrator.');

  if action='reserve' then
    if invite_email is null or length(invite_email)>254 or invite_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
      or coalesce(length(invite_name),0) not between 2 and 120
      or coalesce(length(invite_reason),0) not between 10 and 500
      or invite_role is null or invite_role not in ('doctor','clinical-pharmacist','nutritionist','fitness-trainer') then
      raise exception 'Enter a valid invitation' using errcode='22023';
    end if;
    update nest_private.staff_invitations set state='expired'
      where email=invite_email and state='pending' and expires_at<=now();
    perform nest_private.portal_assert(not exists (
      select 1 from nest_private.staff_invitations where email=invite_email and state='pending'
    ),'An invitation is already pending for this email.');
    perform nest_private.portal_assert(not exists (
      select 1 from auth.users u left join public.portal_accounts a on a.auth_user_id=u.id
      where lower(u.email)=invite_email and (u.email_confirmed_at is not null or a.auth_user_id is not null
        or u.invited_at is null or nullif(u.encrypted_password,'') is not null)
    ),'This email already has an account. Use Approve existing account if staff access is needed.');
    insert into nest_private.staff_invitations(email,name,role,reason,created_by)
      values(invite_email,invite_name,invite_role,invite_reason,auth.uid()) returning id into invite_id;
    return jsonb_build_object('id',invite_id);
  elsif action='cancel' then
    invite_id := (change->>'id')::uuid;
    update nest_private.staff_invitations set state='cancelled'
      where id=invite_id and state='pending';
    perform nest_private.portal_assert(found or exists (
      select 1 from nest_private.staff_invitations where id=invite_id and state='cancelled'
    ),'This invitation is no longer pending. Refresh the staff roster.');
  elsif change is not null then
    raise exception 'Unsupported invitation action' using errcode='22023';
  end if;

  return (select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'name',i.name,'email',i.email,'role',i.role,
    'deliveryRecorded',i.auth_user_id is not null,'expiresAt',i.expires_at) order by i.expires_at desc), '[]'::jsonb)
    from nest_private.staff_invitations i where i.state='pending' and i.expires_at>now());
end $$;

create function nest_private.record_staff_invite_delivery(invitation_id uuid, recipient_id uuid) returns boolean
language sql security definer set search_path='' as $$
  with delivered as (
    update nest_private.staff_invitations i set auth_user_id=recipient_id
    from auth.users u
    where i.id=invitation_id and i.state='pending' and i.expires_at>now()
      and (i.auth_user_id is null or i.auth_user_id=recipient_id)
      and u.id=recipient_id and lower(u.email)=i.email and u.invited_at is not null
      and (i.auth_user_id=recipient_id or nullif(u.encrypted_password,'') is null)
      and not coalesce(u.is_anonymous,false)
    returning i.id
  ) select exists(select 1 from delivered)
$$;

create function nest_private.portal_accept_staff_invite(activate boolean) returns text
language plpgsql security definer set search_path='' as $$
declare
  invite nest_private.staff_invitations%rowtype;
  staff_id text;
begin
  if auth.uid() is null then return null; end if;
  if activate then perform 1 from public.portal_meta where id=1 for update; end if;
  select i.* into invite from nest_private.staff_invitations i
    join auth.users u on u.id=i.auth_user_id and lower(u.email)=i.email
    join public.portal_accounts admin_account on admin_account.auth_user_id=i.created_by
    join public.portal_users admin_user on admin_user.id=admin_account.portal_user_id
    where i.auth_user_id=auth.uid() and i.state='pending' and i.expires_at>now()
      and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
      and admin_account.active and not admin_account.can_switch_demo_roles and admin_user.role='admin'
      and (not activate or nullif(u.encrypted_password,'') is not null)
      and not exists(select 1 from public.portal_accounts a where a.auth_user_id=auth.uid());
  if not found then return null; end if;
  if not activate then return invite.role; end if;

  staff_id := 'usr-staff-'||gen_random_uuid();
  perform nest_private.portal_put('users',jsonb_build_object('id',staff_id,'name',invite.name,
    'email',invite.email,'role',invite.role,'title',initcap(replace(invite.role,'-',' '))));
  insert into public.portal_accounts(auth_user_id,portal_user_id,can_switch_demo_roles,active)
    values(auth.uid(),staff_id,false,true);
  update nest_private.staff_invitations set state='accepted' where id=invite.id;
  perform nest_private.portal_put('auditEvents',jsonb_build_object(
    'id','audit-'||gen_random_uuid(),'at',now(),'actorId',staff_id,
    'authUserId',auth.uid(),'role',invite.role,'action','staff.invite.accept',
    'entityType','staff','entityId',staff_id,'reason',invite.reason,
    'invitationId',invite.id,'invitedByAuthUserId',invite.created_by),true);
  update public.portal_meta set revision=revision+1,updated_at=now() where id=1;
  return invite.role;
end $$;

create function public.portal_staff_invitations(change jsonb default null) returns jsonb
language sql security invoker set search_path='' as $$select nest_private.portal_staff_invitations(change)$$;
create function public.portal_record_staff_invite_delivery(invitation_id uuid, recipient_id uuid) returns boolean
language sql security invoker set search_path='' as $$select nest_private.record_staff_invite_delivery(invitation_id,recipient_id)$$;
create function public.portal_accept_staff_invite(activate boolean default false) returns text
language sql security invoker set search_path='' as $$select nest_private.portal_accept_staff_invite(activate)$$;

revoke all on function nest_private.portal_staff_invitations(jsonb), public.portal_staff_invitations(jsonb),
  nest_private.portal_accept_staff_invite(boolean), public.portal_accept_staff_invite(boolean),
  nest_private.record_staff_invite_delivery(uuid,uuid), public.portal_record_staff_invite_delivery(uuid,uuid)
  from public, anon, authenticated, service_role;
grant execute on function nest_private.portal_staff_invitations(jsonb), public.portal_staff_invitations(jsonb),
  nest_private.portal_accept_staff_invite(boolean), public.portal_accept_staff_invite(boolean) to authenticated;
grant usage on schema nest_private to service_role;
grant execute on function nest_private.record_staff_invite_delivery(uuid,uuid),
  public.portal_record_staff_invite_delivery(uuid,uuid) to service_role;
