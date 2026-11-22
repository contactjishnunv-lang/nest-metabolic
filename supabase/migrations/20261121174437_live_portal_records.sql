-- Default workspaces contain only onboarded patients and registered staff.
-- Demo records remain available solely through the explicitly enabled demo UI.
update public.portal_users u set data=u.data||jsonb_build_object(
 'name',coalesce(nullif(au.raw_user_meta_data->>'full_name',''),nullif(au.raw_user_meta_data->>'name',''),split_part(au.email,'@',1)),
 'email',au.email,'title',initcap(replace(u.role,'-',' '))),updated_at=now()
from public.portal_accounts a join auth.users au on au.id=a.auth_user_id
where a.portal_user_id=u.id and a.active and u.role<>'patient';

create function nest_private.portal_live_snapshot(p_role text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare session jsonb; result jsonb; actor jsonb; c record; item jsonb; items jsonb; keep boolean; visible_patients text[];
begin
 session:=nest_private.portal_actor(null); actor:=session->'user';
 perform nest_private.portal_assert(p_role is null or p_role=actor->>'role','Live workspaces use the role assigned to your account');
 result:=nest_private.portal_snapshot(null);
 select coalesce(array_agg(p.patient_id),array[]::text[]) into visible_patients from public.portal_patient_profiles p
 where nest_private.portal_can_access(actor,p.patient_id);
 for c in select * from nest_private.portal_collections order by ordinal loop
  if c.collection='users' then
   select coalesce(jsonb_agg(u.data order by u.id),'[]'::jsonb) into items from public.portal_users u
   where (u.id=actor->>'id' or u.role<>'patient') and exists(
    select 1 from public.portal_accounts a where a.portal_user_id=u.id and a.active);
   result:=result||jsonb_build_object('visibleUsers',items);
   continue;
  end if;
  items:='[]'::jsonb;
  for item in select value from jsonb_array_elements(result->c.collection) loop
   keep:=case
    when c.collection='patients' then item->>'id'=any(visible_patients)
    when c.collection='auditEvents' then
      (item->>'action'='patient.onboard' and item->>'entityId'=any(visible_patients))
      or (item->>'action' like 'assessment.%' and exists(select 1 from public.portal_assessments a where a.id::text=item->>'entityId' and a.patient_id=any(visible_patients)))
    when c.collection='quotations' then exists(select 1 from public.portal_prescription_requests q where q.id=item->>'requestId' and q.patient_id=any(visible_patients))
    else item->>'patientId'=any(visible_patients)
   end;
   if keep then items:=items||jsonb_build_array(item); end if;
  end loop;
  result:=result||jsonb_build_object(c.collection,items);
 end loop;
 return result;
end $$;
revoke all on function nest_private.portal_live_snapshot(text) from public,anon,authenticated;
grant execute on function nest_private.portal_live_snapshot(text) to authenticated;
create function public.portal_live_snapshot(p_role text default null) returns jsonb
language sql stable security invoker set search_path='' as $$select nest_private.portal_live_snapshot(p_role)$$;
revoke all on function public.portal_live_snapshot(text) from public,anon;
grant execute on function public.portal_live_snapshot(text) to authenticated;
