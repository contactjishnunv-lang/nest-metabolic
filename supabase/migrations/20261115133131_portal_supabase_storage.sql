-- Supabase is the only active portal database. Each entity is an individual row.
-- JSONB preserves the existing typed UI contract; generated keys provide relational integrity.
-- Tables are deny-by-default. Only authenticated, provisioned accounts can use the constrained RPC API.
create schema if not exists nest_private;
revoke all on schema nest_private from public, anon;
grant usage on schema nest_private to authenticated;
create table public.portal_meta (
 id integer primary key check (id=1), revision bigint not null default 1,
 is_demo boolean not null default true, updated_at timestamptz not null default now()
);
insert into public.portal_meta(id) values (1);
alter table public.portal_meta enable row level security;
create table nest_private.portal_seed (
 id integer primary key check(id=1), data jsonb not null
);
alter table nest_private.portal_seed enable row level security;
create table nest_private.portal_collections (
 collection text primary key, table_name text not null unique, ordinal integer not null unique
);
alter table nest_private.portal_collections enable row level security;
insert into nest_private.portal_collections values
('users','portal_users',0),
('patients','portal_patients',1),
('assignments','portal_assignments',2),
('appointments','portal_appointments',3),
('pharmacistReviews','portal_pharmacist_reviews',4),
('consents','portal_consents',5),
('questionnaireSubmissions','portal_questionnaire_submissions',6),
('consultations','portal_consultations',7),
('referrals','portal_referrals',8),
('nutritionPlans','portal_nutrition_plans',9),
('fitnessPlans','portal_fitness_plans',10),
('prescriptionRequests','portal_prescription_requests',11),
('quotations','portal_quotations',12),
('memberships','portal_memberships',13),
('payments','portal_service_payments',14),
('escalations','portal_safety_escalations',15),
('auditEvents','portal_audit_events',16);

create table public.portal_users (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 role text generated always as (data->>'role') stored,
 name text generated always as (data->>'name') stored
);
alter table public.portal_users enable row level security;
revoke all on public.portal_users from anon, authenticated;
comment on table public.portal_users is 'Portal users; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_patients (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 name text generated always as (data->>'name') stored
);
alter table public.portal_patients enable row level security;
revoke all on public.portal_patients from anon, authenticated;
comment on table public.portal_patients is 'Portal patients; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_assignments (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 professional_id text generated always as (data->>'professionalId') stored,
 role text generated always as (data->>'role') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_assignments enable row level security;
revoke all on public.portal_assignments from anon, authenticated;
comment on table public.portal_assignments is 'Portal assignments; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_appointments (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 professional_id text generated always as (data->>'professionalId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_appointments enable row level security;
revoke all on public.portal_appointments from anon, authenticated;
comment on table public.portal_appointments is 'Portal appointments; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_pharmacist_reviews (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 pharmacist_id text generated always as (data->>'pharmacistId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_pharmacist_reviews enable row level security;
revoke all on public.portal_pharmacist_reviews from anon, authenticated;
comment on table public.portal_pharmacist_reviews is 'Portal pharmacistReviews; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_consents (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_consents enable row level security;
revoke all on public.portal_consents from anon, authenticated;
comment on table public.portal_consents is 'Portal consents; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_questionnaire_submissions (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored
);
alter table public.portal_questionnaire_submissions enable row level security;
revoke all on public.portal_questionnaire_submissions from anon, authenticated;
comment on table public.portal_questionnaire_submissions is 'Portal questionnaireSubmissions; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_consultations (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 doctor_id text generated always as (data->>'doctorId') stored,
 appointment_id text generated always as (data->>'appointmentId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_consultations enable row level security;
revoke all on public.portal_consultations from anon, authenticated;
comment on table public.portal_consultations is 'Portal consultations; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_referrals (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 consultation_id text generated always as (data->>'consultationId') stored,
 created_by text generated always as (data->>'createdBy') stored,
 assigned_to text generated always as (data->>'assignedTo') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_referrals enable row level security;
revoke all on public.portal_referrals from anon, authenticated;
comment on table public.portal_referrals is 'Portal referrals; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_nutrition_plans (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 nutritionist_id text generated always as (data->>'nutritionistId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_nutrition_plans enable row level security;
revoke all on public.portal_nutrition_plans from anon, authenticated;
comment on table public.portal_nutrition_plans is 'Portal nutritionPlans; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_fitness_plans (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 trainer_id text generated always as (data->>'trainerId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_fitness_plans enable row level security;
revoke all on public.portal_fitness_plans from anon, authenticated;
comment on table public.portal_fitness_plans is 'Portal fitnessPlans; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_prescription_requests (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 pharmacy_organization text generated always as (data->>'pharmacyOrganization') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_prescription_requests enable row level security;
revoke all on public.portal_prescription_requests from anon, authenticated;
comment on table public.portal_prescription_requests is 'Portal prescriptionRequests; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_quotations (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 request_id text generated always as (data->>'requestId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_quotations enable row level security;
revoke all on public.portal_quotations from anon, authenticated;
comment on table public.portal_quotations is 'Portal quotations; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_memberships (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_memberships enable row level security;
revoke all on public.portal_memberships from anon, authenticated;
comment on table public.portal_memberships is 'Portal memberships; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_service_payments (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_service_payments enable row level security;
revoke all on public.portal_service_payments from anon, authenticated;
comment on table public.portal_service_payments is 'Portal payments; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_safety_escalations (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 patient_id text generated always as (data->>'patientId') stored,
 raised_by text generated always as (data->>'raisedBy') stored,
 assigned_doctor_id text generated always as (data->>'assignedDoctorId') stored,
 status text generated always as (data->>'status') stored
);
alter table public.portal_safety_escalations enable row level security;
revoke all on public.portal_safety_escalations from anon, authenticated;
comment on table public.portal_safety_escalations is 'Portal escalations; protected by the account-scoped RPC boundary. No direct client table access.';

create table public.portal_audit_events (
 id text primary key,
 data jsonb not null check(jsonb_typeof(data)='object' and data->>'id' is not null and data->>'id'=id),
 position integer not null default 0,
 updated_at timestamptz not null default now(),
 actor_id text generated always as (data->>'actorId') stored
);
alter table public.portal_audit_events enable row level security;
revoke all on public.portal_audit_events from anon, authenticated;
comment on table public.portal_audit_events is 'Portal auditEvents; protected by the account-scoped RPC boundary. No direct client table access.';
alter table public.portal_users add constraint portal_users_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_users_patient_id_idx on public.portal_users(patient_id);
alter table public.portal_assignments add constraint portal_assignments_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_assignments_patient_id_idx on public.portal_assignments(patient_id);
alter table public.portal_assignments add constraint portal_assignments_professional_id_fk foreign key (professional_id) references public.portal_users(id) deferrable initially deferred;
create index portal_assignments_professional_id_idx on public.portal_assignments(professional_id);
alter table public.portal_appointments add constraint portal_appointments_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_appointments_patient_id_idx on public.portal_appointments(patient_id);
alter table public.portal_appointments add constraint portal_appointments_professional_id_fk foreign key (professional_id) references public.portal_users(id) deferrable initially deferred;
create index portal_appointments_professional_id_idx on public.portal_appointments(professional_id);
alter table public.portal_pharmacist_reviews add constraint portal_pharmacist_reviews_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_pharmacist_reviews_patient_id_idx on public.portal_pharmacist_reviews(patient_id);
alter table public.portal_pharmacist_reviews add constraint portal_pharmacist_reviews_pharmacist_id_fk foreign key (pharmacist_id) references public.portal_users(id) deferrable initially deferred;
create index portal_pharmacist_reviews_pharmacist_id_idx on public.portal_pharmacist_reviews(pharmacist_id);
alter table public.portal_consents add constraint portal_consents_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_consents_patient_id_idx on public.portal_consents(patient_id);
alter table public.portal_questionnaire_submissions add constraint portal_questionnaire_submissions_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_questionnaire_submissions_patient_id_idx on public.portal_questionnaire_submissions(patient_id);
alter table public.portal_consultations add constraint portal_consultations_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_consultations_patient_id_idx on public.portal_consultations(patient_id);
alter table public.portal_consultations add constraint portal_consultations_doctor_id_fk foreign key (doctor_id) references public.portal_users(id) deferrable initially deferred;
create index portal_consultations_doctor_id_idx on public.portal_consultations(doctor_id);
alter table public.portal_consultations add constraint portal_consultations_appointment_id_fk foreign key (appointment_id) references public.portal_appointments(id) deferrable initially deferred;
create index portal_consultations_appointment_id_idx on public.portal_consultations(appointment_id);
alter table public.portal_referrals add constraint portal_referrals_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_referrals_patient_id_idx on public.portal_referrals(patient_id);
alter table public.portal_referrals add constraint portal_referrals_consultation_id_fk foreign key (consultation_id) references public.portal_consultations(id) deferrable initially deferred;
create index portal_referrals_consultation_id_idx on public.portal_referrals(consultation_id);
alter table public.portal_referrals add constraint portal_referrals_created_by_fk foreign key (created_by) references public.portal_users(id) deferrable initially deferred;
create index portal_referrals_created_by_idx on public.portal_referrals(created_by);
alter table public.portal_referrals add constraint portal_referrals_assigned_to_fk foreign key (assigned_to) references public.portal_users(id) deferrable initially deferred;
create index portal_referrals_assigned_to_idx on public.portal_referrals(assigned_to);
alter table public.portal_nutrition_plans add constraint portal_nutrition_plans_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_nutrition_plans_patient_id_idx on public.portal_nutrition_plans(patient_id);
alter table public.portal_nutrition_plans add constraint portal_nutrition_plans_nutritionist_id_fk foreign key (nutritionist_id) references public.portal_users(id) deferrable initially deferred;
create index portal_nutrition_plans_nutritionist_id_idx on public.portal_nutrition_plans(nutritionist_id);
alter table public.portal_fitness_plans add constraint portal_fitness_plans_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_fitness_plans_patient_id_idx on public.portal_fitness_plans(patient_id);
alter table public.portal_fitness_plans add constraint portal_fitness_plans_trainer_id_fk foreign key (trainer_id) references public.portal_users(id) deferrable initially deferred;
create index portal_fitness_plans_trainer_id_idx on public.portal_fitness_plans(trainer_id);
alter table public.portal_prescription_requests add constraint portal_prescription_requests_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_prescription_requests_patient_id_idx on public.portal_prescription_requests(patient_id);
alter table public.portal_quotations add constraint portal_quotations_request_id_fk foreign key (request_id) references public.portal_prescription_requests(id) deferrable initially deferred;
create index portal_quotations_request_id_idx on public.portal_quotations(request_id);
alter table public.portal_memberships add constraint portal_memberships_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_memberships_patient_id_idx on public.portal_memberships(patient_id);
alter table public.portal_service_payments add constraint portal_service_payments_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_service_payments_patient_id_idx on public.portal_service_payments(patient_id);
alter table public.portal_safety_escalations add constraint portal_safety_escalations_patient_id_fk foreign key (patient_id) references public.portal_patients(id) deferrable initially deferred;
create index portal_safety_escalations_patient_id_idx on public.portal_safety_escalations(patient_id);
alter table public.portal_safety_escalations add constraint portal_safety_escalations_raised_by_fk foreign key (raised_by) references public.portal_users(id) deferrable initially deferred;
create index portal_safety_escalations_raised_by_idx on public.portal_safety_escalations(raised_by);
alter table public.portal_safety_escalations add constraint portal_safety_escalations_assigned_doctor_id_fk foreign key (assigned_doctor_id) references public.portal_users(id) deferrable initially deferred;
create index portal_safety_escalations_assigned_doctor_id_idx on public.portal_safety_escalations(assigned_doctor_id);

create table public.portal_accounts (
 auth_user_id uuid primary key references auth.users(id) on delete cascade,
 portal_user_id text not null references public.portal_users(id),
 can_switch_demo_roles boolean not null default false,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create index portal_accounts_user_idx on public.portal_accounts(portal_user_id);
alter table public.portal_accounts enable row level security;
revoke all on public.portal_accounts, public.portal_meta from anon, authenticated;
grant select on public.portal_accounts to authenticated;
create policy account_reads_own_mapping on public.portal_accounts
 for select to authenticated using(auth_user_id=(select auth.uid()));
-- No INSERT/UPDATE/DELETE policies: roles can only be provisioned by a trusted database administrator.

create function nest_private.portal_actor(p_role text default null) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare account public.portal_accounts%rowtype; actor jsonb;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select * into account from public.portal_accounts where auth_user_id=auth.uid() and active;
 if not found then raise exception 'Your account has not been assigned portal access. Contact the project owner.' using errcode='42501'; end if;
 select data into actor from public.portal_users where id=account.portal_user_id;
 if p_role is not null and p_role<>actor->>'role' then
   if not account.can_switch_demo_roles or not (select is_demo from public.portal_meta where id=1) then
     raise exception 'This account cannot switch portal roles' using errcode='42501';
   end if;
   select data into actor from public.portal_users where role=p_role order by id limit 1;
 end if;
 if actor is null then raise exception 'Portal role is not assigned' using errcode='42501'; end if;
 return jsonb_build_object('user',actor,'role',actor->>'role',
  'canSwitchDemoRoles',account.can_switch_demo_roles and (select is_demo from public.portal_meta where id=1));
end $$;

create function nest_private.portal_can_access(actor jsonb, patient text) returns boolean
language sql stable security invoker set search_path='' as $$
 select case actor->>'role'
 when 'admin' then true
 when 'patient' then actor->>'patientId'=patient
 when 'pharmacy' then exists(select 1 from public.portal_prescription_requests where patient_id=patient and pharmacy_organization=actor->>'organization')
 else exists(select 1 from public.portal_assignments where patient_id=patient and professional_id=actor->>'id' and status<>'completed')
 end
$$;

create function nest_private.portal_put(collection_name text, payload jsonb, prepend boolean default false)
returns void language plpgsql security invoker set search_path='' as $$
declare relation text; n integer;
begin
 select table_name into strict relation from nest_private.portal_collections where collection=collection_name;
 execute format('select coalesce(%s(position),0) %s 1 from public.%I',
 case when prepend then 'min' else 'max' end, case when prepend then '-' else '+' end, relation) into n;
 execute format('insert into public.%I(id,data,position) values ($1,$2,$3)
 on conflict(id) do update set data=excluded.data, updated_at=now()',relation)
 using payload->>'id',payload,n;
end $$;

create function nest_private.portal_assert(condition boolean, message text) returns void
language plpgsql security invoker set search_path='' as $$
begin
 if condition is distinct from true then raise exception '%',message using errcode='42501'; end if;
end $$;

create function nest_private.portal_session(p_role text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin return nest_private.portal_actor(p_role); end $$;

create function nest_private.portal_snapshot(p_role text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare session jsonb; actor jsonb; r text; uid text; c record; item jsonb; result jsonb; items jsonb; visible boolean;
begin
 session:=nest_private.portal_actor(p_role); actor:=session->'user'; r:=actor->>'role'; uid:=actor->>'id';
 result:=jsonb_build_object('revision',(select revision from public.portal_meta where id=1),'currentUser',actor);
 for c in select * from nest_private.portal_collections order by ordinal loop
  items:='[]'::jsonb;
  for item in execute format('select data from public.%I order by position,id',c.table_name) loop
   visible:=false;
   if c.collection='users' then
    visible:=case when r='admin' then item->>'role'<>'patient' else item->>'id'=uid or item->>'role'='doctor' end;
   elsif c.collection='patients' then visible:=nest_private.portal_can_access(actor,item->>'id');
   elsif c.collection='auditEvents' then visible:=r='admin' or item->>'actorId'=uid;
   elsif c.collection='quotations' then
    visible:=r in ('patient','admin','pharmacy') and exists(
     select 1 from public.portal_prescription_requests p where p.id=item->>'requestId'
     and nest_private.portal_can_access(actor,p.patient_id)
     and (r<>'pharmacy' or p.pharmacy_organization=actor->>'organization'));
   elsif nest_private.portal_can_access(actor,item->>'patientId') then
    visible:=case c.collection
     when 'assignments' then r in ('admin','patient') or item->>'professionalId'=uid
     when 'appointments' then r in ('admin','patient') or item->>'professionalId'=uid
     when 'pharmacistReviews' then r in ('admin','patient') or item->>'pharmacistId'=uid
     when 'consents' then r in ('admin','patient')
     when 'questionnaireSubmissions' then r in ('admin','patient','clinical-pharmacist')
     when 'consultations' then r in ('admin','patient') or (r='doctor' and item->>'doctorId'=uid)
     when 'referrals' then r in ('admin','patient','doctor') or item->>'assignedTo'=uid
     when 'nutritionPlans' then r in ('admin','doctor')
       or (r='patient' and item->>'status' in ('published','revision-due'))
       or (r='nutritionist' and item->>'nutritionistId'=uid)
     when 'fitnessPlans' then r in ('admin','doctor')
       or (r='patient' and item->>'status'='published')
       or (r='fitness-trainer' and item->>'trainerId'=uid)
     when 'prescriptionRequests' then r in ('admin','patient') or (r='pharmacy' and item->>'pharmacyOrganization'=actor->>'organization')
     when 'memberships' then r in ('admin','patient','doctor')
     when 'payments' then r in ('admin','patient')
     when 'escalations' then r='admin' or (r='doctor' and item->>'assignedDoctorId'=uid)
       or (r not in ('patient','pharmacy','doctor') and item->>'raisedBy'=uid)
     else false end;
   end if;
   if visible then
    if c.collection='pharmacistReviews' then
     if r='admin' then item:=(item-'professionalNote')||'{"patientQuestions":[],"reportedConcerns":[]}'::jsonb;
     elsif r='patient' then item:=item-'professionalNote'; end if;
    elsif c.collection='questionnaireSubmissions' and r='admin' then item:=item||'{"concerns":[],"patientQuestions":[]}'::jsonb;
    elsif c.collection='consultations' and r in ('admin','patient') then
     item:=item-'assessment'-'plan';
     if r='admin' then item:=item||'{"presentingConcern":"Restricted clinical consultation"}'::jsonb; end if;
    elsif c.collection='referrals' and r='admin' then item:=item||'{"reason":"Restricted clinical referral"}'::jsonb;
    elsif c.collection='nutritionPlans' and r='admin' then item:=(item-'followUp')||'{"goals":[],"notes":"Restricted clinical plan"}'::jsonb;
    elsif c.collection='fitnessPlans' and r='admin' then item:=(item-'followUp')||'{"activities":[],"restrictions":[]}'::jsonb;
    elsif c.collection='escalations' and r='admin' then item:=(item-'response')||'{"concern":"Restricted clinical incident"}'::jsonb;
    end if;
    items:=items||jsonb_build_array(item);
   end if;
  end loop;
  if c.collection='auditEvents' then
   select coalesce(jsonb_agg(value),'[]'::jsonb) into items from
    (select value from jsonb_array_elements(items) limit case when r='admin' then 20 else 10 end) limited;
  end if;
  result:=result||jsonb_build_object(case when c.collection='users' then 'visibleUsers' else c.collection end,items);
 end loop;
 return result;
end $$;

create function nest_private.portal_mutate(p_role text, mutation jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 session jsonb; actor jsonb; r text; uid text; patient text; a text; item jsonb; related jsonb;
 ident text; appt text; consultation text; quote text; assignment jsonb; discipline text;
 c record; seed jsonb; new_id text; step integer; fields text[]; field text; limit_length integer;
begin
 session:=nest_private.portal_actor(p_role); actor:=session->'user'; r:=actor->>'role'; uid:=actor->>'id'; patient:=actor->>'patientId';
 -- One transaction serializes related records and the audit event. No read/overwrite race.
 perform 1 from public.portal_meta where id=1 for update;
 if jsonb_typeof(mutation)<>'object' or octet_length(mutation::text)>32768 then
  raise exception 'Invalid portal action' using errcode='22023';
 end if;
 a:=mutation->>'action';
 if a is null or a not in ('appointment.reschedule','appointment.complete','review.submit','review.assign','review.complete',
 'consultation.book','consultation.complete','nutrition.save','nutrition.publish','nutrition.followup',
 'fitness.save','fitness.publish','fitness.followup','escalation.create','escalation.acknowledge',
 'prescription.submit','prescription.verify','quotation.issue','quotation.accept','fulfilment.advance','demo.reset') then
  raise exception 'Unknown portal action' using errcode='22023';
 end if;
 fields:=case a
 when 'appointment.reschedule' then array['appointmentId','startsAt']
 when 'appointment.complete' then array['appointmentId']
 when 'review.assign' then array['reviewId','pharmacistId']
 when 'review.complete' then array['reviewId','summary']
 when 'consultation.book' then array['startsAt','presentingConcern']
 when 'consultation.complete' then array['consultationId','patientSummary']
 when 'nutrition.save' then array['planId','notes']
 when 'nutrition.publish' then array['planId']
 when 'nutrition.followup' then array['planId','followUp']
 when 'fitness.save' then array['planId']
 when 'fitness.publish' then array['planId']
 when 'fitness.followup' then array['planId','followUp']
 when 'escalation.create' then array['patientId','concern']
 when 'escalation.acknowledge' then array['escalationId','response']
 when 'prescription.submit' then array['prescriptionReference']
 when 'prescription.verify' then array['requestId','stock']
 when 'quotation.issue' then array['requestId']
 when 'quotation.accept' then array['quotationId']
 when 'fulfilment.advance' then array['requestId']
 else array[]::text[] end;
 foreach field in array fields loop
  limit_length:=case when field='notes' then 1000 when field in ('summary','presentingConcern','patientSummary','followUp','concern','response') then 500 else 120 end;
  if jsonb_typeof(mutation->field) is distinct from 'string' or length(mutation->>field)<1 or length(mutation->>field)>limit_length then
   raise exception 'Invalid field: %',field using errcode='22023';
  end if;
 end loop;
 foreach field in array array['concerns','patientQuestions','restrictions'] loop
  if (a='review.submit' and field in ('concerns','patientQuestions')) or (a='fitness.save' and field='restrictions') then
   if jsonb_typeof(mutation->field) is distinct from 'array' then raise exception 'Invalid list: %',field using errcode='22023'; end if;
   if jsonb_array_length(mutation->field)>12 or (field='restrictions' and jsonb_array_length(mutation->field)=0)
    or exists(select 1 from jsonb_array_elements(mutation->field) x where jsonb_typeof(x)<>'string' or length(x#>>'{}') not between 1 and 240) then
    raise exception 'Invalid list: %',field using errcode='22023';
   end if;
  end if;
 end loop;
 if a in ('review.submit','consultation.book','prescription.submit') then
  perform nest_private.portal_assert(r='patient' and patient is not null,'Only a patient can submit this action');
  if mutation->'consent' is distinct from 'true'::jsonb then raise exception 'Consent required' using errcode='22023'; end if;
 end if;
 if a in ('consultation.book','appointment.reschedule') then perform (mutation->>'startsAt')::timestamptz; end if;
 new_id:=gen_random_uuid()::text;
 if a='demo.reset' then
  perform nest_private.portal_assert(r='admin' and (session->>'canSwitchDemoRoles')::boolean,'Only a provisioned demo administrator can reset demo records');
  select data into strict seed from nest_private.portal_seed where id=1;
  -- Preserve accounts and audit history. Only synthetic workflow rows are restored.
  for c in select * from nest_private.portal_collections where collection not in ('users','patients','auditEvents') order by ordinal desc loop
   execute format('delete from public.%I',c.table_name);
  end loop;
  for c in select * from nest_private.portal_collections where collection not in ('users','patients','auditEvents') order by ordinal loop
   for item in select value from jsonb_array_elements(seed->c.collection) loop
    perform nest_private.portal_put(c.collection,item);
   end loop;
  end loop;
  ident:='nest-demo';
 elsif a in ('appointment.reschedule','appointment.complete') then
  select data into item from public.portal_appointments where id=mutation->>'appointmentId';
  perform nest_private.portal_assert(item is not null,'Appointment not found');
  if a='appointment.reschedule' then
   perform nest_private.portal_assert(r='admin','Only operations can reschedule appointments');
   item:=item||jsonb_build_object('startsAt',mutation->>'startsAt','status','scheduled');
  else
   perform nest_private.portal_assert(r='admin' or (r='doctor' and item->>'professionalId'=uid),'Only the assigned doctor or operations can complete this appointment');
   item:=item||'{"status":"completed"}'::jsonb;
  end if;
  perform nest_private.portal_put('appointments',item); ident:=item->>'id';
 elsif a='review.submit' then
  if jsonb_typeof(mutation->'medicationCount') is distinct from 'number' or (mutation->>'medicationCount')::numeric not between 0 and 30
   or (mutation->>'medicationCount')::numeric<>trunc((mutation->>'medicationCount')::numeric) then raise exception 'Invalid medication count' using errcode='22023'; end if;
  ident:='review-'||new_id;
  perform nest_private.portal_put('consents',jsonb_build_object('id','consent-'||new_id,'patientId',patient,'service','GLP-1 Expert Review','version','demo-v1','acceptedAt',now(),'status','accepted'));
  perform nest_private.portal_put('questionnaireSubmissions',jsonb_build_object('id','questionnaire-'||new_id,'patientId',patient,'service','GLP-1 Expert Review','submittedAt',now(),'medicationCount',mutation->'medicationCount','concerns',mutation->'concerns','patientQuestions',mutation->'patientQuestions'));
  perform nest_private.portal_put('pharmacistReviews',jsonb_build_object('id',ident,'patientId',patient,'status','queued','questionnaireScreens',12,'medicationCount',mutation->'medicationCount','reportedConcerns',mutation->'concerns','patientQuestions',mutation->'patientQuestions'),true);
  perform nest_private.portal_put('payments',jsonb_build_object('id','pay-'||new_id,'patientId',patient,'service','GLP-1 Expert Review','amount',99,'status','recorded','owner','Nest'),true);
 elsif a in ('review.assign','review.complete') then
  select data into item from public.portal_pharmacist_reviews where id=mutation->>'reviewId';
  perform nest_private.portal_assert(item is not null,'Review not found');
  if a='review.assign' then
   perform nest_private.portal_assert(r='admin','Only operations can assign reviews');
   select data into related from public.portal_users where id=mutation->>'pharmacistId' and role='clinical-pharmacist';
   perform nest_private.portal_assert(related is not null,'Pharmacist not found');
   item:=item||jsonb_build_object('pharmacistId',related->>'id','status','scheduled');
   update public.portal_assignments set data=data||jsonb_build_object('professionalId',related->>'id'),updated_at=now()
    where patient_id=item->>'patientId' and role='clinical-pharmacist';
  else
   perform nest_private.portal_assert(r='clinical-pharmacist' and item->>'pharmacistId'=uid and nest_private.portal_can_access(actor,item->>'patientId'),'This review is not assigned to you');
   item:=item||jsonb_build_object('status','completed','patientSummary',mutation->>'summary','professionalNote','Fictional review completed. No diagnosis, prescription or treatment approval was created.');
  end if;
  perform nest_private.portal_put('pharmacistReviews',item); ident:=item->>'id';
 elsif a='consultation.book' then
  select data into assignment from public.portal_assignments where patient_id=patient and role='doctor' and status='active' order by id limit 1;
  perform nest_private.portal_assert(assignment is not null,'No doctor is assigned');
  ident:='consult-'||new_id; appt:='appt-'||new_id;
  perform nest_private.portal_put('consents',jsonb_build_object('id','consent-'||new_id,'patientId',patient,'service','Doctor Consultation','version','demo-v1','acceptedAt',now(),'status','accepted'));
  perform nest_private.portal_put('appointments',jsonb_build_object('id',appt,'patientId',patient,'professionalId',assignment->>'professionalId','professionalRole','doctor','service','Independent doctor consultation','startsAt',mutation->>'startsAt','status','scheduled'));
  perform nest_private.portal_put('consultations',jsonb_build_object('id',ident,'patientId',patient,'doctorId',assignment->>'professionalId','appointmentId',appt,'status','draft','presentingConcern',mutation->>'presentingConcern'),true);
  perform nest_private.portal_put('payments',jsonb_build_object('id','pay-'||new_id,'patientId',patient,'service','Doctor Consultation','amount',499,'status','recorded','owner','Nest'),true);
 elsif a='consultation.complete' then
  select data into item from public.portal_consultations where id=mutation->>'consultationId';
  perform nest_private.portal_assert(r='doctor' and item->>'doctorId'=uid and nest_private.portal_can_access(actor,item->>'patientId'),'This consultation is not assigned to you');
  if jsonb_typeof(mutation->'referNutrition') is distinct from 'boolean' or jsonb_typeof(mutation->'referFitness') is distinct from 'boolean' then raise exception 'Referral selections required' using errcode='22023'; end if;
  item:=item||jsonb_build_object('status','completed','assessment','Fictional clinician assessment recorded for workflow demonstration.','plan','Clinician-guided follow-up recorded. No automatic medicine decision was generated.','patientSummary',mutation->>'patientSummary');
  perform nest_private.portal_put('consultations',item); ident:=item->>'id';
  update public.portal_appointments set data=data||'{"status":"completed"}'::jsonb,updated_at=now() where id=item->>'appointmentId';
  foreach discipline in array array['nutritionist','fitness-trainer'] loop
   if (discipline='nutritionist' and (mutation->>'referNutrition')::boolean) or (discipline='fitness-trainer' and (mutation->>'referFitness')::boolean) then
    select data into assignment from public.portal_assignments where patient_id=item->>'patientId' and role=discipline and status<>'completed' order by id limit 1;
    perform nest_private.portal_assert(assignment is not null,'No professional is assigned for this referral');
    perform nest_private.portal_put('referrals',jsonb_build_object('id','referral-'||gen_random_uuid(),'patientId',item->>'patientId','consultationId',item->>'id','createdBy',uid,'discipline',discipline,'assignedTo',assignment->>'professionalId','reason','Clinician referral following the fictional consultation.','status','sent'),true);
    if discipline='nutritionist' then
     perform nest_private.portal_put('nutritionPlans',jsonb_build_object('id','nutrition-'||gen_random_uuid(),'patientId',item->>'patientId','nutritionistId',assignment->>'professionalId','status','referred','title','Personalised nutrition plan','goals',jsonb_build_array('Regular protein intake','Hydration through the day'),'notes','Referral received. Draft plan pending.'),true);
    else
     perform nest_private.portal_put('fitnessPlans',jsonb_build_object('id','fitness-'||gen_random_uuid(),'patientId',item->>'patientId','trainerId',assignment->>'professionalId','status','referred','title','Progressive movement plan','activities',jsonb_build_array('Comfortable walking'),'restrictions',jsonb_build_array('Follow clinician-provided limits')),true);
    end if;
   end if;
  end loop;
 elsif a in ('nutrition.save','nutrition.publish','nutrition.followup','fitness.save','fitness.publish','fitness.followup') then
  if a like 'nutrition.%' then
   select data into item from public.portal_nutrition_plans where id=mutation->>'planId';
   perform nest_private.portal_assert(r='nutritionist' and item->>'nutritionistId'=uid and nest_private.portal_can_access(actor,item->>'patientId'),'This nutrition plan is not assigned to you');
   if a='nutrition.save' then item:=item||jsonb_build_object('notes',mutation->>'notes','status','draft');
   elsif a='nutrition.publish' then item:=item||'{"status":"published"}'::jsonb;
   else item:=item||jsonb_build_object('followUp',mutation->>'followUp','status','revision-due'); end if;
   perform nest_private.portal_put('nutritionPlans',item); discipline:='nutritionist';
  else
   select data into item from public.portal_fitness_plans where id=mutation->>'planId';
   perform nest_private.portal_assert(r='fitness-trainer' and item->>'trainerId'=uid and nest_private.portal_can_access(actor,item->>'patientId'),'This activity plan is not assigned to you');
   if a='fitness.save' then item:=item||jsonb_build_object('restrictions',mutation->'restrictions','status','draft');
   elsif a='fitness.publish' then item:=item||'{"status":"published"}'::jsonb;
   else item:=item||jsonb_build_object('followUp',mutation->>'followUp'); end if;
   perform nest_private.portal_put('fitnessPlans',item); discipline:='fitness-trainer';
  end if;
  if a in ('nutrition.publish','fitness.publish') then
   update public.portal_referrals set data=data||'{"status":"completed"}'::jsonb,updated_at=now() where patient_id=item->>'patientId' and data->>'discipline'=discipline;
  end if;
  ident:=item->>'id';
 elsif a='escalation.create' then
  perform nest_private.portal_assert(r in ('doctor','clinical-pharmacist','nutritionist','fitness-trainer') and nest_private.portal_can_access(actor,mutation->>'patientId'),'Cannot escalate an unassigned patient');
  select data into assignment from public.portal_assignments where patient_id=mutation->>'patientId' and role='doctor' and status<>'completed' order by id limit 1;
  perform nest_private.portal_assert(assignment is not null,'No doctor is assigned');
  ident:='esc-'||new_id;
  perform nest_private.portal_put('escalations',jsonb_build_object('id',ident,'patientId',mutation->>'patientId','raisedBy',uid,'assignedDoctorId',assignment->>'professionalId','severity','priority','concern',mutation->>'concern','status','open'),true);
 elsif a='escalation.acknowledge' then
  select data into item from public.portal_safety_escalations where id=mutation->>'escalationId';
  perform nest_private.portal_assert(r='doctor' and item->>'assignedDoctorId'=uid and nest_private.portal_can_access(actor,item->>'patientId'),'This escalation is not assigned to you');
  perform nest_private.portal_put('escalations',item||jsonb_build_object('status','acknowledged','response',mutation->>'response')); ident:=item->>'id';
 elsif a='prescription.submit' then
  if jsonb_typeof(mutation->'coldChainRequired') is distinct from 'boolean' then raise exception 'Cold chain selection required' using errcode='22023'; end if;
  ident:='rx-'||new_id;
  perform nest_private.portal_put('consents',jsonb_build_object('id','consent-'||new_id,'patientId',patient,'service','Prescription Assistance','version','demo-v1','acceptedAt',now(),'status','accepted'));
  perform nest_private.portal_put('prescriptionRequests',jsonb_build_object('id',ident,'patientId',patient,'pharmacyOrganization','Harbour Licensed Pharmacy Demo','prescriptionReference',mutation->>'prescriptionReference','verificationStatus','queued','fulfillmentStatus','not-started','coldChainRequired',mutation->'coldChainRequired'),true);
 elsif a in ('prescription.verify','quotation.issue','fulfilment.advance') then
  select data into item from public.portal_prescription_requests where id=mutation->>'requestId';
  perform nest_private.portal_assert(r='pharmacy' and item->>'pharmacyOrganization'=actor->>'organization','This request is not assigned to your pharmacy');
  if a='prescription.verify' then
   if mutation->>'stock' not in ('available','limited','unavailable') then raise exception 'Invalid stock status' using errcode='22023'; end if;
   item:=item||jsonb_build_object('verificationStatus',case when mutation->>'stock'='unavailable' then 'clarification-required' else 'verified' end);
  elsif a='quotation.issue' then
   perform nest_private.portal_assert(item->>'verificationStatus'='verified','Verify the prescription first');
   if jsonb_typeof(mutation->'productPrice') is distinct from 'number' or (mutation->>'productPrice')::numeric not between 1 and 100000
    or (mutation->>'productPrice')::numeric<>trunc((mutation->>'productPrice')::numeric) then raise exception 'Invalid product price' using errcode='22023'; end if;
   quote:=coalesce(item->>'quotationId','quote-'||new_id);
   perform nest_private.portal_put('quotations',jsonb_build_object('id',quote,'requestId',item->>'id','product','Fictional prescribed product','strength','Test strength','quantity','One demonstration pack','stock','available','productPrice',mutation->'productPrice','deliveryCharge',90,'tax',0,'status','issued'));
   item:=item||jsonb_build_object('quotationId',quote,'fulfillmentStatus','awaiting-acceptance');
  else
   perform nest_private.portal_assert(item->>'fulfillmentStatus' in ('payment-confirmed','dispensed','packed','dispatched'),'A patient must accept the quote before fulfilment can advance');
   item:=item||jsonb_build_object('fulfillmentStatus',case item->>'fulfillmentStatus' when 'payment-confirmed' then 'dispensed' when 'dispensed' then 'packed' when 'packed' then 'dispatched' else 'delivered' end);
  end if;
  perform nest_private.portal_put('prescriptionRequests',item); ident:=item->>'id';
 elsif a='quotation.accept' then
  select data into item from public.portal_quotations where id=mutation->>'quotationId';
  select data into related from public.portal_prescription_requests where id=item->>'requestId';
  perform nest_private.portal_assert(r='patient' and related->>'patientId'=patient and item->>'status'='issued','This quotation is not available for acceptance');
  perform nest_private.portal_put('quotations',item||'{"status":"accepted"}'::jsonb);
  -- This remains a synthetic payment state, never a real payment confirmation.
  perform nest_private.portal_put('prescriptionRequests',related||'{"fulfillmentStatus":"payment-confirmed"}'::jsonb); ident:=item->>'id';
 end if;
 perform nest_private.portal_put('auditEvents',jsonb_build_object('id','audit-'||gen_random_uuid(),'at',now(),'actorId',uid,'authUserId',auth.uid(),'role',r,'action',a,'entityType',split_part(a,'.',1),'entityId',ident),true);
 update public.portal_meta set revision=revision+1,updated_at=now() where id=1;
 return nest_private.portal_snapshot(p_role);
end $$;

-- Public RPC wrappers are SECURITY INVOKER. The three private entrypoints validate
-- auth.uid() and a database-managed account mapping before reading/writing anything.
revoke all on all functions in schema nest_private from public, anon, authenticated;
grant execute on function nest_private.portal_session(text), nest_private.portal_snapshot(text), nest_private.portal_mutate(text,jsonb) to authenticated;

create function public.portal_session(p_role text default null) returns jsonb
language sql stable security invoker set search_path='' as $$ select nest_private.portal_session(p_role) $$;
create function public.portal_snapshot(p_role text default null) returns jsonb
language sql stable security invoker set search_path='' as $$ select nest_private.portal_snapshot(p_role) $$;
create function public.portal_mutate(p_role text, mutation jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select nest_private.portal_mutate(p_role,mutation) $$;
revoke all on function public.portal_session(text), public.portal_snapshot(text), public.portal_mutate(text,jsonb) from public, anon;
grant execute on function public.portal_session(text), public.portal_snapshot(text), public.portal_mutate(text,jsonb) to authenticated;
