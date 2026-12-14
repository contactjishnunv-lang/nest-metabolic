-- Know Your Numbers: results a signed-in person chooses to save (requirements §9).
-- Owner-only. The table has no client grants; the app reads and writes through
-- public.kyn_saved_results(), which only ever touches rows for auth.uid().
-- Only the entered measurements are stored; results are recalculated in the app
-- from the stored inputs, and thresholds_version records which reference set
-- was current when the entry was saved.

create table public.kyn_results (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  assessed_on date not null,
  age smallint not null check (age between 18 and 120),
  sex text not null check (sex in ('male','female')),
  height_cm numeric(4,1) not null check (height_cm between 50 and 272),
  weight_kg numeric(4,1) not null check (weight_kg between 10 and 400),
  goal_kg numeric(4,1) check (goal_kg between 10 and 400),
  waist_cm numeric(4,1) check (waist_cm between 20 and 300),
  hip_cm numeric(4,1) check (hip_cm between 20 and 300),
  neck_cm numeric(4,1) check (neck_cm between 10 and 100),
  pregnant boolean not null default false check (not pregnant or sex = 'female'),
  thresholds_version text not null check (char_length(thresholds_version) between 1 and 64),
  consent_version text not null check (char_length(consent_version) between 1 and 64),
  consented_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (auth_user_id, assessed_on)
);
create index kyn_results_owner_date_idx on public.kyn_results (auth_user_id, assessed_on desc);

alter table public.kyn_results enable row level security;
revoke all on public.kyn_results from public, anon, authenticated;
comment on table public.kyn_results is
  'Know Your Numbers measurements saved by the account owner with explicit consent. Personal health data (DPDP Act 2023). Owner-only access via public.kyn_saved_results().';

create function nest_private.kyn_saved_results(p_action text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  owner uuid := auth.uid();
  notice_version constant text := 'kyn-save-v1';
  max_entries constant integer := 400;
  entry_date date;
  today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if owner is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  p_payload := coalesce(p_payload, '{}'::jsonb);

  if p_action = 'save' then
    perform nest_private.portal_assert(p_payload->>'consentVersion' = notice_version,
      'Please agree to the current privacy notice before saving');
    entry_date := (p_payload->>'assessedOn')::date;
    perform nest_private.portal_assert(entry_date between date '2000-01-01' and today,
      'Choose an assessment date that is not in the future');
    perform nest_private.portal_assert(
      (select count(*) from public.kyn_results where auth_user_id = owner) < max_entries
      or exists (select 1 from public.kyn_results where auth_user_id = owner and assessed_on = entry_date),
      'You have reached the maximum number of saved results. Delete older entries first');

    insert into public.kyn_results as r (
      auth_user_id, assessed_on, age, sex, height_cm, weight_kg, goal_kg, waist_cm, hip_cm, neck_cm,
      pregnant, thresholds_version, consent_version
    ) values (
      owner, entry_date,
      (p_payload->>'age')::smallint,
      p_payload->>'sex',
      (p_payload->>'heightCm')::numeric,
      (p_payload->>'weightKg')::numeric,
      nullif(p_payload->>'goalKg', '')::numeric,
      nullif(p_payload->>'waistCm', '')::numeric,
      nullif(p_payload->>'hipCm', '')::numeric,
      nullif(p_payload->>'neckCm', '')::numeric,
      coalesce((p_payload->>'pregnant')::boolean, false),
      p_payload->>'thresholdsVersion',
      notice_version
    )
    on conflict (auth_user_id, assessed_on) do update set
      age = excluded.age, sex = excluded.sex, height_cm = excluded.height_cm, weight_kg = excluded.weight_kg,
      goal_kg = excluded.goal_kg, waist_cm = excluded.waist_cm, hip_cm = excluded.hip_cm, neck_cm = excluded.neck_cm,
      pregnant = excluded.pregnant, thresholds_version = excluded.thresholds_version,
      consent_version = excluded.consent_version, consented_at = now(), updated_at = now();

  elsif p_action = 'delete' then
    delete from public.kyn_results where auth_user_id = owner and id = (p_payload->>'id')::uuid;
    if not found then
      raise exception 'Saved result not found' using errcode = 'P0002';
    end if;

  elsif p_action = 'delete-all' then
    delete from public.kyn_results where auth_user_id = owner;

  elsif p_action is distinct from 'list' then
    raise exception 'Unknown action' using errcode = '22023';
  end if;

  return jsonb_build_object(
    'noticeVersion', notice_version,
    'maxEntries', max_entries,
    'results', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'assessedOn', r.assessed_on, 'age', r.age, 'sex', r.sex,
        'heightCm', r.height_cm, 'weightKg', r.weight_kg, 'goalKg', r.goal_kg,
        'waistCm', r.waist_cm, 'hipCm', r.hip_cm, 'neckCm', r.neck_cm, 'pregnant', r.pregnant,
        'thresholdsVersion', r.thresholds_version, 'consentVersion', r.consent_version,
        'consentedAt', r.consented_at, 'updatedAt', r.updated_at
      ) order by r.assessed_on)
      from public.kyn_results r where r.auth_user_id = owner
    ), '[]'::jsonb)
  );
end
$$;
revoke all on function nest_private.kyn_saved_results(text, jsonb) from public, anon, authenticated;
grant execute on function nest_private.kyn_saved_results(text, jsonb) to authenticated;

create function public.kyn_saved_results(p_action text default 'list', p_payload jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select nest_private.kyn_saved_results(p_action, p_payload)
$$;
revoke all on function public.kyn_saved_results(text, jsonb) from public, anon, authenticated;
grant execute on function public.kyn_saved_results(text, jsonb) to authenticated;
