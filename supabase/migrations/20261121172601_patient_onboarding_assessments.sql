-- Patient-owned onboarding and immutable intake submissions. Existing fictional fixtures are preserved.
create table public.portal_patient_profiles (
 patient_id text primary key references public.portal_patients(id),
 auth_user_id uuid not null unique references auth.users(id) on delete restrict,
 full_name text not null check(length(full_name) between 2 and 100),
 city text not null check(length(city) between 2 and 100),
 age integer not null check(age between 18 and 120),
 height_cm numeric not null check(height_cm between 80 and 250),
 weight_kg numeric not null check(weight_kg between 20 and 400),
 preferred_language text not null check(preferred_language in ('English','Malayalam','Hindi','Other')),
 phone text not null default '' check(length(phone)<=20 and phone ~ '^[+0-9 ()-]*$'),
 created_at timestamptz not null default now()
);
alter table public.portal_patient_profiles enable row level security;
revoke all on public.portal_patient_profiles from public,anon,authenticated;
create policy intake_rpc_only on public.portal_patient_profiles for all to anon,authenticated using(false) with check(false);

create table public.portal_assessments (
 id uuid primary key default gen_random_uuid(),
 patient_id text not null references public.portal_patient_profiles(patient_id),
 auth_user_id uuid not null references auth.users(id) on delete restrict,
 request_id uuid not null,
 answers jsonb not null check(jsonb_typeof(answers)='object'),
 report_preparation jsonb not null check(jsonb_typeof(report_preparation)='object'),
 plan_interest text check(plan_interest in ('start','progress')),
 status text not null default 'submitted' check(status in ('submitted','assigned','reviewed')),
 assigned_doctor_id text references public.portal_users(id),
 patient_summary text check(length(patient_summary) between 10 and 2000),
 submitted_at timestamptz not null default now(),
 reviewed_at timestamptz,
 unique(auth_user_id,request_id)
);
create index portal_assessments_patient_idx on public.portal_assessments(patient_id,submitted_at desc);
create index portal_assessments_doctor_idx on public.portal_assessments(assigned_doctor_id,status);
create index portal_assessments_queue_idx on public.portal_assessments(status,submitted_at);
create table public.portal_assessment_consents (
 assessment_id uuid primary key references public.portal_assessments(id),
 auth_user_id uuid not null references auth.users(id) on delete restrict,
 patient_id text not null references public.portal_patients(id),
 version text not null,
 notice text not null,
 accepted_at timestamptz not null default now()
);
create index portal_assessment_consents_auth_idx on public.portal_assessment_consents(auth_user_id);
create index portal_assessment_consents_patient_idx on public.portal_assessment_consents(patient_id);
create table public.portal_assessment_reviews (
 id uuid primary key default gen_random_uuid(),
 assessment_id uuid not null references public.portal_assessments(id),
 doctor_id text not null references public.portal_users(id),
 auth_user_id uuid not null references auth.users(id) on delete restrict,
 patient_summary text not null check(length(patient_summary) between 10 and 2000),
 created_at timestamptz not null default now()
);
create index portal_assessment_reviews_assessment_idx on public.portal_assessment_reviews(assessment_id);
create index portal_assessment_reviews_doctor_idx on public.portal_assessment_reviews(doctor_id);
create index portal_assessment_reviews_auth_idx on public.portal_assessment_reviews(auth_user_id);
alter table public.portal_assessments enable row level security;
alter table public.portal_assessment_consents enable row level security;
alter table public.portal_assessment_reviews enable row level security;
revoke all on public.portal_assessments,public.portal_assessment_consents,public.portal_assessment_reviews from public,anon,authenticated;
create policy intake_rpc_only on public.portal_assessments for all to anon,authenticated using(false) with check(false);
create policy intake_rpc_only on public.portal_assessment_consents for all to anon,authenticated using(false) with check(false);
create policy intake_rpc_only on public.portal_assessment_reviews for all to anon,authenticated using(false) with check(false);

create function nest_private.patient_onboard(profile jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare account public.portal_accounts%rowtype; actor jsonb; patient text; user_id text; email text; field text; record public.portal_patient_profiles%rowtype;
begin
 if auth.uid() is null then raise exception 'Sign in before creating a profile' using errcode='28000'; end if;
 select u.email into email from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false);
 if not found then raise exception 'Confirm your email before creating a patient profile' using errcode='42501'; end if;
 perform 1 from public.portal_meta where id=1 for update;
 select * into account from public.portal_accounts where auth_user_id=auth.uid();
 if found then
  select data into actor from public.portal_users where id=account.portal_user_id;
  perform nest_private.portal_assert(account.active and not account.can_switch_demo_roles and actor->>'role'='patient','This account cannot create a patient profile. Contact the project owner.');
  patient:=actor->>'patientId'; user_id:=actor->>'id';
  select * into record from public.portal_patient_profiles where auth_user_id=auth.uid();
  if found then return jsonb_build_object('patientId',record.patient_id,'created',false); end if;
 end if;
 if jsonb_typeof(profile) is distinct from 'object' or length(profile::text)>3000
 or exists(select 1 from jsonb_object_keys(profile) k where k not in ('fullName','city','age','heightCm','weightKg','preferredLanguage','phone')) then
  raise exception 'Invalid profile' using errcode='22023';
 end if;
 foreach field in array array['fullName','city','preferredLanguage','phone'] loop
  if jsonb_typeof(profile->field) is distinct from 'string' then raise exception 'Invalid profile field: %',field using errcode='22023'; end if;
 end loop;
 foreach field in array array['age','heightCm','weightKg'] loop
  if jsonb_typeof(profile->field) is distinct from 'number' then raise exception 'Invalid profile field: %',field using errcode='22023'; end if;
 end loop;
 if (profile->>'age')::numeric<>trunc((profile->>'age')::numeric) then raise exception 'Age must be a whole number' using errcode='22023'; end if;
 patient:=coalesce(patient,'pt-'||gen_random_uuid()); user_id:=coalesce(user_id,'usr-patient-'||gen_random_uuid());
 insert into public.portal_patient_profiles(patient_id,auth_user_id,full_name,city,age,height_cm,weight_kg,preferred_language,phone)
 values(patient,auth.uid(),trim(profile->>'fullName'),trim(profile->>'city'),(profile->>'age')::int,(profile->>'heightCm')::numeric,(profile->>'weightKg')::numeric,profile->>'preferredLanguage',trim(profile->>'phone'));
 -- Foreign keys to portal_patients are deferred until this transaction completes.
 perform nest_private.portal_put('patients',jsonb_build_object('id',patient,'name',trim(profile->>'fullName'),'age',(profile->>'age')::int,'city',trim(profile->>'city'),
 'membership','No active membership','membershipStatus','not-started','weightKg',(profile->>'weightKg')::numeric,'heightCm',(profile->>'heightCm')::numeric,
 'preferredLanguage',profile->>'preferredLanguage','administrativeStatus','awaiting-review'));
 perform nest_private.portal_put('users',jsonb_build_object('id',user_id,'role','patient','name',trim(profile->>'fullName'),'email',email,'title','Patient','patientId',patient));
 insert into public.portal_accounts(auth_user_id,portal_user_id) values(auth.uid(),user_id) on conflict(auth_user_id) do nothing;
 perform nest_private.portal_put('auditEvents',jsonb_build_object('id','audit-'||gen_random_uuid(),'at',now(),'actorId',user_id,'authUserId',auth.uid(),'role','patient','action','patient.onboard','entityType','patient','entityId',patient),true);
 update public.portal_meta set revision=revision+1,updated_at=now() where id=1;
 return jsonb_build_object('patientId',patient,'created',true);
end $$;
-- Creation is one transaction; the profile FK is checked after its portal patient row is inserted.
alter table public.portal_patient_profiles drop constraint portal_patient_profiles_patient_id_fkey;
alter table public.portal_patient_profiles add constraint portal_patient_profiles_patient_id_fkey foreign key(patient_id) references public.portal_patients(id) deferrable initially deferred;

create function nest_private.patient_profile() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare session jsonb; actor jsonb; result jsonb;
begin
 session:=nest_private.portal_actor(null); actor:=session->'user';
 perform nest_private.portal_assert(actor->>'role'='patient' and not (session->>'canSwitchDemoRoles')::boolean,'Use your own patient account');
 select jsonb_build_object('patientId',p.patient_id,'fullName',p.full_name,'city',p.city,'age',p.age,
 'heightCm',p.height_cm,'weightKg',p.weight_kg,'preferredLanguage',p.preferred_language,'phone',p.phone)
 into result from public.portal_patient_profiles p where p.auth_user_id=auth.uid() and p.patient_id=actor->>'patientId';
 return result;
end $$;

create function nest_private.assessment_submit(submission jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare session jsonb; actor jsonb; patient text; assessment_uuid uuid; request_uuid uuid; answers jsonb; reports jsonb; field text; prior public.portal_assessments%rowtype; notice constant text := 'I agree that my fictional profile and assessment answers will be stored in the Nest Metabolic development database and made available to authorized operations staff and assigned reviewers for testing. This is not a medical consultation, emergency service, appointment or payment.';
begin
 session:=nest_private.portal_actor(null); actor:=session->'user'; patient:=actor->>'patientId';
 perform nest_private.portal_assert(actor->>'role'='patient' and not (session->>'canSwitchDemoRoles')::boolean,'Use your own patient account to submit an assessment');
 perform nest_private.portal_assert(exists(select 1 from public.portal_patient_profiles where patient_id=patient and auth_user_id=auth.uid()),'Complete your patient profile first');
 perform 1 from public.portal_meta where id=1 for update;
 if jsonb_typeof(submission) is distinct from 'object' or octet_length(submission::text)>24576
 or not (submission ?& array['requestId','answers','reports','planInterest','consent','noticeVersion'])
 or exists(select 1 from jsonb_object_keys(submission) k where k not in ('requestId','answers','reports','planInterest','consent','noticeVersion'))
 or submission->'consent' is distinct from 'true'::jsonb or submission->>'noticeVersion' is distinct from 'assessment-preview-v1' then
  raise exception 'Current consent and valid assessment details are required' using errcode='22023';
 end if;
 request_uuid:=(submission->>'requestId')::uuid; answers:=submission->'answers'; reports:=submission->'reports';
 if jsonb_typeof(answers) is distinct from 'object' or not(answers ?& array['age','sex','height','weight','goal','concerns','history','medications','risk1','risk2','diet','activity','sleep'])
 or (select count(*) from jsonb_object_keys(answers))<>13 then raise exception 'Complete all assessment answers' using errcode='22023'; end if;
 foreach field in array array['age','sex','height','weight','goal','concerns','history','medications','risk1','risk2','diet','activity','sleep'] loop
  if jsonb_typeof(answers->field) is distinct from 'string' or length(trim(answers->>field))<1
   or length(answers->>field)>(case when field in ('history','medications') then 4000 when field='concerns' then 2000 else 100 end)
  then raise exception 'Invalid assessment answer: %',field using errcode='22023'; end if;
 end loop;
 if (answers->>'age') !~ '^[0-9]+$' or (answers->>'age')::numeric not between 18 and 120
 or (answers->>'height')::numeric not between 80 and 250 or (answers->>'weight')::numeric not between 20 and 400
 or answers->>'sex' not in ('Female','Male','Intersex / another variation','Prefer to discuss with clinician')
 or answers->>'goal' not in ('Improve metabolic health','Manage weight','Understand appetite patterns','Support a diagnosed condition')
 or answers->>'risk1' not in ('Yes','No','Not sure') or answers->>'risk2' not in ('Yes','No','Not applicable / prefer to discuss')
 or answers->>'diet' not in ('Vegetarian','Non-vegetarian','Vegan','Mixed diet','Other / prefer to discuss')
 or answers->>'activity' not in ('Mostly seated','Light activity','Moderate activity','High activity')
 or answers->>'sleep' not in ('Under 5 hours','5-6 hours','7-8 hours','Over 8 hours','Varies significantly') then
  raise exception 'Unsupported assessment answer' using errcode='22023';
 end if;
 if jsonb_typeof(reports) is distinct from 'object' or not(reports ?& array['choice','laboratoryPathway','laboratoryName','approximateDate'])
 or (select count(*) from jsonb_object_keys(reports))<>4 then raise exception 'Invalid report preference' using errcode='22023'; end if;
 foreach field in array array['choice','laboratoryPathway','laboratoryName','approximateDate'] loop
  if jsonb_typeof(reports->field) is distinct from 'string' then raise exception 'Invalid report field' using errcode='22023'; end if;
 end loop;
 if reports->>'choice' not in ('have','none') or reports->>'laboratoryPathway' not in ('','own','partner','later') or length(reports->>'laboratoryName')>100
 or reports->>'approximateDate' !~ '^([0-9]{4}-(0[1-9]|1[0-2]))?$'
 or (submission->>'planInterest' is not null and submission->>'planInterest' not in ('start','progress')) then raise exception 'Invalid report or plan preference' using errcode='22023'; end if;
 select * into prior from public.portal_assessments where auth_user_id=auth.uid() and request_id=request_uuid;
 if found then
  if prior.answers<>answers or prior.report_preparation<>reports or prior.plan_interest is distinct from submission->>'planInterest' then
   raise exception 'This submission reference was already used for different answers' using errcode='23505';
  end if;
  return jsonb_build_object('id',prior.id,'status',prior.status,'submittedAt',prior.submitted_at,'created',false);
 end if;
 insert into public.portal_assessments(patient_id,auth_user_id,request_id,answers,report_preparation,plan_interest)
 values(patient,auth.uid(),request_uuid,answers,reports,submission->>'planInterest') returning portal_assessments.id into assessment_uuid;
 insert into public.portal_assessment_consents(assessment_id,auth_user_id,patient_id,version,notice)
 values(assessment_uuid,auth.uid(),patient,'assessment-preview-v1',notice);
 update public.portal_patients set data=data||jsonb_build_object('age',(answers->>'age')::int,'heightCm',(answers->>'height')::numeric,'weightKg',(answers->>'weight')::numeric,'administrativeStatus','awaiting-review'),updated_at=now() where portal_patients.id=patient;
 perform nest_private.portal_put('auditEvents',jsonb_build_object('id','audit-'||gen_random_uuid(),'at',now(),'actorId',actor->>'id','authUserId',auth.uid(),'role','patient','action','assessment.submit','entityType','assessment','entityId',assessment_uuid),true);
 update public.portal_meta set revision=revision+1,updated_at=now() where portal_meta.id=1;
 return jsonb_build_object('id',assessment_uuid,'status','submitted','submittedAt',now(),'created',true);
end $$;

create function nest_private.assessment_list(p_role text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare session jsonb; actor jsonb; r text; result jsonb:='[]'::jsonb; item jsonb; a public.portal_assessments%rowtype;
begin
 session:=nest_private.portal_actor(p_role); actor:=session->'user'; r:=actor->>'role';
 for a in select * from public.portal_assessments where r='admin'
  or (r='patient' and patient_id=actor->>'patientId' and auth_user_id=auth.uid())
  or (r='doctor' and assigned_doctor_id=actor->>'id' and nest_private.portal_can_access(actor,patient_id))
  order by submitted_at desc,id loop
  item:=jsonb_build_object('id',a.id,'patientId',a.patient_id,'patientName',(select data->>'name' from public.portal_patients where id=a.patient_id),
  'status',a.status,'submittedAt',a.submitted_at,'assignedDoctorId',a.assigned_doctor_id,'planInterest',a.plan_interest);
  if r in ('patient','doctor') then
   item:=item||jsonb_build_object('answers',a.answers,'reports',a.report_preparation,'patientSummary',a.patient_summary,
    'consentVersion',(select version from public.portal_assessment_consents where assessment_id=a.id));
  end if;
  result:=result||jsonb_build_array(item);
 end loop;
 return result;
end $$;

create function nest_private.assessment_update(p_role text, change jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare session jsonb; actor jsonb; r text; a public.portal_assessments%rowtype; doctor jsonb; summary text;
begin
 session:=nest_private.portal_actor(p_role); actor:=session->'user'; r:=actor->>'role';
 perform 1 from public.portal_meta where id=1 for update;
 if jsonb_typeof(change) is distinct from 'object' or length(change::text)>3000 then raise exception 'Invalid assessment update' using errcode='22023'; end if;
 select * into a from public.portal_assessments where id=(change->>'assessmentId')::uuid for update;
 perform nest_private.portal_assert(a.id is not null,'Assessment not found');
 if change->>'action'='assign' then
  perform nest_private.portal_assert(r='admin','Only operations can assign an assessment');
  perform nest_private.portal_assert(a.status<>'reviewed','A reviewed assessment cannot be reassigned');
  select data into doctor from public.portal_users where id=change->>'doctorId' and role='doctor';
  perform nest_private.portal_assert(doctor is not null,'Choose a registered doctor');
  update public.portal_assessments set assigned_doctor_id=doctor->>'id',status='assigned' where id=a.id;
  perform nest_private.portal_put('assignments',jsonb_build_object('id','intake-assignment-'||a.id,'patientId',a.patient_id,'professionalId',doctor->>'id','role','doctor','status','active'));
 elsif change->>'action'='review' then
  perform nest_private.portal_assert(r='doctor' and a.assigned_doctor_id=actor->>'id' and nest_private.portal_can_access(actor,a.patient_id),'This assessment is not assigned to you');
  summary:=trim(change->>'patientSummary');
  if jsonb_typeof(change->'patientSummary') is distinct from 'string' or length(summary) not between 10 and 2000 then raise exception 'Enter a review summary between 10 and 2000 characters' using errcode='22023'; end if;
  insert into public.portal_assessment_reviews(assessment_id,doctor_id,auth_user_id,patient_summary) values(a.id,actor->>'id',auth.uid(),summary);
  update public.portal_assessments set status='reviewed',patient_summary=summary,reviewed_at=now() where id=a.id;
 else raise exception 'Unsupported assessment update' using errcode='22023'; end if;
 perform nest_private.portal_put('auditEvents',jsonb_build_object('id','audit-'||gen_random_uuid(),'at',now(),'actorId',actor->>'id','authUserId',auth.uid(),'role',r,'action','assessment.'||(change->>'action'),'entityType','assessment','entityId',a.id),true);
 update public.portal_meta set revision=revision+1,updated_at=now() where id=1;
 return nest_private.assessment_list(p_role);
end $$;

revoke all on function nest_private.patient_profile(),nest_private.patient_onboard(jsonb),nest_private.assessment_submit(jsonb),nest_private.assessment_list(text),nest_private.assessment_update(text,jsonb) from public,anon,authenticated;
grant execute on function nest_private.patient_profile(),nest_private.patient_onboard(jsonb),nest_private.assessment_submit(jsonb),nest_private.assessment_list(text),nest_private.assessment_update(text,jsonb) to authenticated;
create function public.patient_profile() returns jsonb language sql stable security invoker set search_path='' as $$select nest_private.patient_profile()$$;
create function public.patient_onboard(profile jsonb) returns jsonb language sql security invoker set search_path='' as $$select nest_private.patient_onboard(profile)$$;
create function public.assessment_submit(submission jsonb) returns jsonb language sql security invoker set search_path='' as $$select nest_private.assessment_submit(submission)$$;
create function public.assessment_list(p_role text default null) returns jsonb language sql stable security invoker set search_path='' as $$select nest_private.assessment_list(p_role)$$;
create function public.assessment_update(p_role text, change jsonb) returns jsonb language sql security invoker set search_path='' as $$select nest_private.assessment_update(p_role,change)$$;
revoke all on function public.patient_profile(),public.patient_onboard(jsonb),public.assessment_submit(jsonb),public.assessment_list(text),public.assessment_update(text,jsonb) from public,anon;
grant execute on function public.patient_profile(),public.patient_onboard(jsonb),public.assessment_submit(jsonb),public.assessment_list(text),public.assessment_update(text,jsonb) to authenticated;

-- A demo reset may touch only the original fictional fixture patients, never onboarded patients.
do $rewrite$
declare definition text; previous text;
begin
 select pg_get_functiondef('nest_private.portal_mutate(text,jsonb)'::regprocedure) into definition;
 previous:=definition;
 definition:=replace(definition,
 'execute format(''delete from public.%I'',c.table_name);',
 'if c.collection=''quotations'' then
    delete from public.portal_quotations where request_id in (select id from public.portal_prescription_requests where patient_id in (select value->>''id'' from jsonb_array_elements(seed->''patients'')));
   else
    execute format(''delete from public.%I where patient_id in (select value->>''''id'''' from jsonb_array_elements($1))'',c.table_name) using seed->''patients'';
   end if;');
 if definition=previous then raise exception 'Demo reset implementation changed; review required'; end if;
 execute definition;
end $rewrite$;
