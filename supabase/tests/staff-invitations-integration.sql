begin;

insert into auth.users(id,email,email_confirmed_at,invited_at,encrypted_password) values
  ('92000000-0000-0000-0000-000000000001','invite-admin@example.invalid',now(),null,'fixture'),
  ('92000000-0000-0000-0000-000000000002','invite-recipient@example.invalid',null,now(),null),
  ('92000000-0000-0000-0000-000000000003','invite-unrelated@example.invalid',now(),null,'fixture'),
  ('92000000-0000-0000-0000-000000000004','invite-cancelled@example.invalid',now(),now(),null),
  ('92000000-0000-0000-0000-000000000005','invite-existing@example.invalid',null,null,'fixture');
insert into public.portal_users(id,data) values
  ('usr-invite-admin','{"id":"usr-invite-admin","name":"Fictional invite admin","email":"invite-admin@example.invalid","role":"admin","title":"Admin"}');
insert into public.portal_accounts(auth_user_id,portal_user_id,can_switch_demo_roles) values
  ('92000000-0000-0000-0000-000000000001','usr-invite-admin',false);

set local role authenticated;
select set_config('request.jwt.claim.sub','92000000-0000-0000-0000-000000000001',true);
do $$
declare
  payload constant jsonb := '{"action":"reserve","email":"invite-recipient@example.invalid","name":"Fictional invited doctor","role":"doctor","reason":"Fictional credentials checked."}';
  invitation jsonb := public.portal_staff_invitations(payload);
begin
  perform set_config('test.staff_invitation',invitation->>'id',true);
  begin
    perform public.portal_staff_invitations(payload);
    raise exception 'Duplicate invitation accepted';
  exception when insufficient_privilege then assert SQLERRM='An invitation is already pending for this email.'; end;
  begin
    perform public.portal_staff_invitations(payload || '{"email":"invite-existing@example.invalid"}');
    raise exception 'Existing unconfirmed signup accepted as an invite';
  exception when insufficient_privilege then assert SQLERRM like 'This email already has an account%'; end;
  begin
    perform public.portal_staff_invitations(payload || '{"email":"invite-cancelled@example.invalid"}');
    raise exception 'Existing confirmed account accepted as an invite';
  exception when insufficient_privilege then assert SQLERRM like 'This email already has an account%'; end;
  begin
    perform public.portal_record_staff_invite_delivery((invitation->>'id')::uuid,'92000000-0000-0000-0000-000000000002');
    raise exception 'Authenticated caller could bind delivery';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
set local role service_role;
do $$
declare invitation uuid := current_setting('test.staff_invitation')::uuid;
begin
  assert not public.portal_record_staff_invite_delivery(invitation,'92000000-0000-0000-0000-000000000003');
  assert public.portal_record_staff_invite_delivery(invitation,'92000000-0000-0000-0000-000000000002');
end $$;

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','92000000-0000-0000-0000-000000000003',true);
do $$ begin
  assert public.portal_accept_staff_invite(true) is null;
  begin
    perform public.portal_staff_invitations();
    raise exception 'An unrelated user could list invitations';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','92000000-0000-0000-0000-000000000002',true);
do $$ begin assert public.portal_accept_staff_invite() is null; end $$;

reset role;
update auth.users set email_confirmed_at=now() where id='92000000-0000-0000-0000-000000000002';
set local role authenticated;
do $$ begin
  assert public.portal_accept_staff_invite()='doctor';
  assert public.portal_accept_staff_invite(true) is null;
end $$;

reset role;
update auth.users set encrypted_password='fixture' where id='92000000-0000-0000-0000-000000000002';
set local role authenticated;
do $$ begin
  assert public.portal_accept_staff_invite(true)='doctor';
  assert public.portal_session()->>'role'='doctor';
  assert not (public.portal_session()->>'canSwitchDemoRoles')::boolean;
  assert public.portal_accept_staff_invite(true) is null;
end $$;

reset role;
update auth.users set email_confirmed_at=null where id='92000000-0000-0000-0000-000000000004';
set local role authenticated;
select set_config('request.jwt.claim.sub','92000000-0000-0000-0000-000000000001',true);
do $$
declare invitation jsonb := public.portal_staff_invitations('{"action":"reserve","email":"invite-cancelled@example.invalid","name":"Cancelled fictional invite","role":"doctor","reason":"Fictional credentials checked."}');
begin
  perform public.portal_staff_invitations(jsonb_build_object('action','cancel','id',invitation->>'id'));
  perform set_config('test.cancelled_invitation',invitation->>'id',true);
  assert public.portal_staff_invitations()='[]'::jsonb;
end $$;
reset role;
set local role service_role;
do $$ begin
  assert not public.portal_record_staff_invite_delivery(current_setting('test.cancelled_invitation')::uuid,'92000000-0000-0000-0000-000000000004');
end $$;

rollback;
select 'PASS: invited identity binding, password gate, duplicate and access checks, role activation and cancellation' as verification;
