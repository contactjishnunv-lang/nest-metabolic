-- Event triggers are internal DDL hooks and must not be executable by API clients.
-- This does not change the ensure_rls event trigger or its automatic RLS behavior.
do $$
begin
 if to_regprocedure('public.rls_auto_enable()') is not null then
  revoke execute on function public.rls_auto_enable() from public,anon,authenticated;
 end if;
end $$;
