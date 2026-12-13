-- Fictional data only. Run as database owner in migrated staging or local PostgreSQL.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at)
select ('71000000-0000-0000-0000-00000000000'||n)::uuid,'authenticated','authenticated',
  'kyn-test-'||n||'@example.invalid',now() from generate_series(1,2) n;

set local role authenticated;
do $test$
declare
  user_a constant text := '71000000-0000-0000-0000-000000000001';
  user_b constant text := '71000000-0000-0000-0000-000000000002';
  today date := (now() at time zone 'Asia/Kolkata')::date;
  entry jsonb := jsonb_build_object('consentVersion','kyn-save-v1','thresholdsVersion','kyn-thresholds-2026-12-v1',
    'age',40,'sex','female','heightCm',160,'weightKg',62.4,'waistCm',84,'hipCm',98,'neckCm',null,'goalKg',null,'pregnant',false);
  result jsonb;
  a_id uuid;
  failed boolean;
begin
  assert not has_table_privilege(current_user,'public.kyn_results','SELECT'),'Direct table SELECT enabled';
  assert not has_table_privilege(current_user,'public.kyn_results','INSERT'),'Direct table INSERT enabled';
  assert not has_function_privilege('anon','public.kyn_saved_results(text,jsonb)','EXECUTE'),'Anon execution enabled';

  perform set_config('request.jwt.claim.sub',user_a,true);
  result := public.kyn_saved_results('list','{}');
  assert jsonb_array_length(result->'results') = 0,'New account should have no results';

  -- Consent is required
  failed := false;
  begin
    perform public.kyn_saved_results('save', entry - 'consentVersion' || jsonb_build_object('assessedOn',today));
  exception when others then failed := true; end;
  assert failed,'Saved without consent';

  -- Future dates are rejected
  failed := false;
  begin
    perform public.kyn_saved_results('save', entry || jsonb_build_object('assessedOn',today + 2));
  exception when others then failed := true; end;
  assert failed,'Saved a future date';

  -- Under-18 entries are rejected by the table constraint
  failed := false;
  begin
    perform public.kyn_saved_results('save', entry || jsonb_build_object('assessedOn',today,'age',16));
  exception when others then failed := true; end;
  assert failed,'Saved an under-18 entry';

  -- Save two dates; saving the same date again replaces it
  perform public.kyn_saved_results('save', entry || jsonb_build_object('assessedOn',today - 30,'weightKg',65));
  result := public.kyn_saved_results('save', entry || jsonb_build_object('assessedOn',today));
  assert jsonb_array_length(result->'results') = 2,'Expected two saved dates';
  result := public.kyn_saved_results('save', entry || jsonb_build_object('assessedOn',today,'weightKg',61.9));
  assert jsonb_array_length(result->'results') = 2,'Same-date save should replace, not add';
  assert (result->'results'->1->>'weightKg')::numeric = 61.9,'Same-date save did not update';
  assert (result->'results'->0->>'assessedOn')::date = today - 30,'Results should be oldest first';
  a_id := (result->'results'->0->>'id')::uuid;

  -- Another account cannot see or delete A's results
  perform set_config('request.jwt.claim.sub',user_b,true);
  result := public.kyn_saved_results('list','{}');
  assert jsonb_array_length(result->'results') = 0,'User B can see user A results';
  failed := false;
  begin
    perform public.kyn_saved_results('delete', jsonb_build_object('id',a_id));
  exception when sqlstate 'P0002' then failed := true; end;
  assert failed,'User B deleted user A result';
  perform public.kyn_saved_results('delete-all','{}');

  -- A's data survives B's delete-all; A can delete one, then all
  perform set_config('request.jwt.claim.sub',user_a,true);
  result := public.kyn_saved_results('list','{}');
  assert jsonb_array_length(result->'results') = 2,'User B delete-all affected user A';
  result := public.kyn_saved_results('delete', jsonb_build_object('id',a_id));
  assert jsonb_array_length(result->'results') = 1,'Single delete failed';
  result := public.kyn_saved_results('delete-all','{}');
  assert jsonb_array_length(result->'results') = 0,'Delete-all failed';

  -- Unauthenticated calls are refused
  perform set_config('request.jwt.claim.sub','',true);
  failed := false;
  begin
    perform public.kyn_saved_results('list','{}');
  exception when sqlstate '28000' then failed := true; end;
  assert failed,'Unauthenticated list allowed';
end
$test$;
reset role;
rollback;
select 'PASS: Know Your Numbers saved results — consent, date and age checks, same-date replace, owner isolation, delete and delete-all' as verification;
