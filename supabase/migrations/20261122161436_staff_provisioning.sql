-- Live workspaces use the filtered snapshot. Keep the original implementation
-- available to internal callers. Existing clients get the live snapshot unless
-- their account is explicitly allowed to read the demo data.
revoke execute on function nest_private.portal_snapshot(text) from authenticated;

create function nest_private.portal_compatible_snapshot(p_role text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if (nest_private.portal_actor(p_role)->>'canSwitchDemoRoles')::boolean then
    return nest_private.portal_snapshot(p_role);
  end if;
  return nest_private.portal_live_snapshot(p_role);
end $$;

revoke all on function nest_private.portal_compatible_snapshot(text) from public, anon, authenticated;
grant execute on function nest_private.portal_compatible_snapshot(text) to authenticated;
create or replace function public.portal_snapshot(p_role text default null) returns jsonb
language sql stable security invoker set search_path='' as $$
  select nest_private.portal_compatible_snapshot(p_role)
$$;

create function nest_private.portal_manage_staff(change jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  actor jsonb;
  action text := change->>'action';
  staff_roles constant text[] := array['doctor','clinical-pharmacist','nutritionist','fitness-trainer'];
  staff_role text := change->>'role';
  staff_name text := trim(change->>'name');
  staff_email text := lower(trim(change->>'email'));
  reason text := trim(change->>'reason');
  target_auth uuid;
  target_staff text;
  target_role text;
  target_account public.portal_accounts%rowtype;
begin
  if change is not null then
    perform 1 from public.portal_meta where id=1 for update;
  end if;
  actor := nest_private.portal_actor(null);
  perform nest_private.portal_assert(actor->>'role'='admin'
    and not exists(select 1 from public.portal_accounts where auth_user_id=auth.uid() and can_switch_demo_roles),
    'Staff management requires an authorized administrator');

  if change is not null then
    if jsonb_typeof(change) is distinct from 'object' or length(change::text)>2500
      or jsonb_typeof(change->'reason') is distinct from 'string'
      or length(reason) not between 10 and 500 then
      raise exception 'Enter a staff access reason between 10 and 500 characters' using errcode='22023';
    end if;

    if action='approve' then
      if staff_role is null or not (staff_role=any(staff_roles))
        or jsonb_typeof(change->'name') is distinct from 'string' or length(staff_name) not between 2 and 120
        or jsonb_typeof(change->'email') is distinct from 'string' or length(staff_email)>254 then
        raise exception 'Enter a staff name, confirmed email and supported professional role' using errcode='22023';
      end if;
      select u.id into target_auth from auth.users u
      where lower(u.email)=staff_email and u.email_confirmed_at is not null
        and not coalesce(u.is_anonymous,false);
      perform nest_private.portal_assert(target_auth is not null,'The staff member must confirm their account email first');
      select * into target_account from public.portal_accounts where auth_user_id=target_auth;
      if found then
        target_staff := target_account.portal_user_id;
        select role into target_role from public.portal_users where id=target_staff;
        perform nest_private.portal_assert(not target_account.can_switch_demo_roles and target_role=staff_role,
          'This account already has a different portal role');
        perform nest_private.portal_assert(not target_account.active,'This staff account already has active access');
      else
        target_staff := 'usr-staff-'||gen_random_uuid();
      end if;
      perform nest_private.portal_put('users',jsonb_build_object('id',target_staff,'name',staff_name,
        'email',staff_email,'role',staff_role,'title',initcap(replace(staff_role,'-',' '))));
      insert into public.portal_accounts(auth_user_id,portal_user_id,can_switch_demo_roles,active)
        values(target_auth,target_staff,false,true)
        on conflict(auth_user_id) do update set active=true;
    elsif action='revoke' then
      select a.* into target_account from public.portal_accounts a
      join public.portal_users u on u.id=a.portal_user_id
      where u.id=change->>'staffId' and u.role=any(staff_roles)
        and a.active and not a.can_switch_demo_roles;
      perform nest_private.portal_assert(target_account.auth_user_id is not null,'Choose an active staff account');
      target_staff := target_account.portal_user_id;
      update public.portal_accounts set active=false where auth_user_id=target_account.auth_user_id;
      -- Remove current intake assignments while keeping reviewed records and their authors.
      update public.portal_assessments set assigned_doctor_id=null,status='submitted'
      where assigned_doctor_id=target_staff and status='assigned';
      update public.portal_assignments
      set data=jsonb_set(data,'{status}','"inactive"'::jsonb),updated_at=now()
      where data->>'professionalId'=target_staff and data->>'status'='active';
    else
      raise exception 'Unsupported staff action' using errcode='22023';
    end if;

    perform nest_private.portal_put('auditEvents',jsonb_build_object(
      'id','audit-'||gen_random_uuid(),'at',now(),'actorId',actor->'user'->>'id',
      'authUserId',auth.uid(),'role','admin','action','staff.'||action,
      'entityType','staff','entityId',target_staff,'reason',reason),true);
    update public.portal_meta set revision=revision+1,updated_at=now() where id=1;
  end if;

  return (select coalesce(jsonb_agg(jsonb_build_object('id',u.id,'name',u.name,
    'email',au.email,'role',u.role,'active',a.active) order by u.name,u.id),'[]'::jsonb)
    from public.portal_accounts a join public.portal_users u on u.id=a.portal_user_id
    join auth.users au on au.id=a.auth_user_id
    where u.role=any(staff_roles) and not a.can_switch_demo_roles);
end $$;

revoke all on function nest_private.portal_manage_staff(jsonb) from public, anon, authenticated;
grant execute on function nest_private.portal_manage_staff(jsonb) to authenticated;
create function public.portal_manage_staff(change jsonb default null) returns jsonb
language sql security invoker set search_path='' as $$
  select nest_private.portal_manage_staff(change)
$$;
revoke all on function public.portal_manage_staff(jsonb) from public, anon, authenticated;
grant execute on function public.portal_manage_staff(jsonb) to authenticated;

-- Check the acting account after taking the shared workspace write lock.
-- Require an active account for live doctor assignments, including direct RPC use.
do $migration$
declare
  source text := pg_get_functiondef('nest_private.assessment_update(text,jsonb)'::regprocedure);
  actor_line constant text := 'session:=nest_private.portal_actor(p_role); actor:=session->''user''; r:=actor->>''role'';';
  lock_line constant text := 'perform 1 from public.portal_meta where id=1 for update;';
  doctor_line constant text := 'where id=change->>''doctorId'' and role=''doctor'';';
begin
  if strpos(source,actor_line)=0 or strpos(source,lock_line)=0 or strpos(source,doctor_line)=0 then
    raise exception 'Unexpected assessment_update definition';
  end if;
  source := replace(replace(source,actor_line,''),lock_line,lock_line||E'\n '||actor_line);
  source := replace(source,doctor_line,
    'where id=change->>''doctorId'' and role=''doctor'' and
      ((session->>''canSwitchDemoRoles'')::boolean or exists(
        select 1 from public.portal_accounts doctor_account where doctor_account.portal_user_id=portal_users.id
        and doctor_account.active and not doctor_account.can_switch_demo_roles));');
  execute source;
end $migration$;
