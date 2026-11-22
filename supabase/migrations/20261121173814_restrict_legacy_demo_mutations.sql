-- New patient accounts must not invoke the legacy demo's synthetic payments/bookings.
-- Intake actions remain available through their separate, account-scoped functions.
do $guard$
declare definition text; previous text;
begin
 select pg_get_functiondef('nest_private.portal_mutate(text,jsonb)'::regprocedure) into definition;
 previous:=definition;
 definition:=replace(definition,'perform 1 from public.portal_meta where id=1 for update;',
 'perform nest_private.portal_assert((session->>''canSwitchDemoRoles'')::boolean,''These legacy actions are available only to approved demo accounts. Use the assessment workflow.'');
  perform 1 from public.portal_meta where id=1 for update;');
 if definition=previous then raise exception 'Review the legacy mutation function before applying this guard'; end if;
 execute definition;
end $guard$;
