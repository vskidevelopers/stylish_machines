-- 020_import_requests_workflow.sql
-- Milestone 1F: Vehicle importation request workflow.
-- Additive migration: no historical migrations are modified, no data is deleted.
-- Safe to run once in the Supabase SQL editor (idempotent where possible).

-- ---------------------------------------------------------------------------
-- 1. Lifecycle enum additions.
--    Existing values are preserved. Spec mapping:
--      quotation_sent -> existing 'quotation_provided'
--      'contacted' and 'confirmed' are added below.
-- ---------------------------------------------------------------------------
alter type public.import_request_status add value if not exists 'contacted' before 'sourcing';
alter type public.import_request_status add value if not exists 'confirmed' before 'in_progress';

-- ---------------------------------------------------------------------------
-- 2. import_requests: condition preference, follow-up scheduling, optional budget.
--    budget_max was NOT NULL; the public form treats budget as optional,
--    so the constraint is relaxed (no existing rows are affected).
-- ---------------------------------------------------------------------------
alter table public.import_requests
  add column if not exists preferred_condition public.vehicle_condition,
  add column if not exists next_follow_up_at timestamptz,
  alter column budget_max drop not null;

comment on column public.import_requests.preferred_condition is 'Customer condition preference (new/used/reconditioned); optional';
comment on column public.import_requests.next_follow_up_at is 'Next staff follow-up scheduled for this request; optional';

-- ---------------------------------------------------------------------------
-- 3. Idempotency ledger for public import submissions.
--    No direct access for anon/authenticated; written only inside the RPC.
-- ---------------------------------------------------------------------------
create table if not exists public.import_submission_attempts (
  idempotency_key uuid primary key,
  ip_fingerprint text not null,
  import_request_id uuid references public.import_requests (id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.import_submission_attempts is 'Idempotency keys for public import request submissions; HMAC fingerprint only, never raw IPs';

alter table public.import_submission_attempts enable row level security;
revoke all on public.import_submission_attempts from anon, authenticated;
grant all on public.import_submission_attempts to service_role;

-- ---------------------------------------------------------------------------
-- 4. Atomic public submission RPC.
--    Creates contact -> import_request -> initial activity in one transaction.
--    Idempotent: replaying the same key returns the original request code.
--    SECURITY DEFINER; execute granted to service_role only (Server Action).
-- ---------------------------------------------------------------------------
create or replace function public.create_import_request (
  p_full_name text,
  p_phone text,
  p_whatsapp text default null,
  p_email text default null,
  p_location text default null,
  p_make text default null,
  p_model text default null,
  p_min_year integer default null,
  p_max_year integer default null,
  p_body_type text default null,
  p_transmission text default null,
  p_fuel_type text default null,
  p_condition text default null,
  p_budget_min numeric default null,
  p_budget_max numeric default null,
  p_currency text default 'KES',
  p_requirements text default null,
  p_idempotency_key uuid default null,
  p_ip_fingerprint text default null
)
returns json
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_contact_id uuid;
  v_request_id uuid;
  v_request_code text;
  v_existing_id uuid;
  v_existing_code text;
  v_attempt integer;
begin
  if p_idempotency_key is null or p_ip_fingerprint is null then
    raise exception 'invalid_submission_token';
  end if;

  -- Server-side validation (never trust the browser).
  if p_full_name is null or length(btrim(p_full_name)) < 2 or length(btrim(p_full_name)) > 100 then
    raise exception 'invalid_full_name';
  end if;
  if p_phone is null or btrim(p_phone) !~ '^(\+254|0)[17][0-9]{8}$' then
    raise exception 'invalid_phone';
  end if;
  if p_make is null or btrim(p_make) = '' or length(btrim(p_make)) > 80
     or p_model is null or btrim(p_model) = '' or length(btrim(p_model)) > 80 then
    raise exception 'invalid_vehicle';
  end if;
  if p_min_year is not null and p_max_year is not null and p_min_year > p_max_year then
    raise exception 'invalid_year_range';
  end if;
  if p_budget_min is not null and p_budget_max is not null and p_budget_min > p_budget_max then
    raise exception 'invalid_budget';
  end if;
  if p_budget_min is not null and p_budget_min < 0 then
    raise exception 'invalid_budget';
  end if;

  -- Claim the idempotency key first. A concurrent duplicate blocks here and
  -- then returns the original request instead of creating a second one.
  begin
    insert into public.import_submission_attempts (idempotency_key, ip_fingerprint)
    values (p_idempotency_key, p_ip_fingerprint);
  exception when unique_violation then
    select a.import_request_id, r.request_code
      into v_existing_id, v_existing_code
      from public.import_submission_attempts a
      join public.import_requests r on r.id = a.import_request_id
     where a.idempotency_key = p_idempotency_key;
    if v_existing_id is not null then
      return json_build_object(
        'request_id', v_existing_id,
        'request_code', v_existing_code,
        'duplicate', true
      );
    end if;
    raise exception 'duplicate_submission_in_progress';
  end;

  insert into public.contacts (full_name, phone, whatsapp_phone, email, location_text, preferred_channel)
  values (
    btrim(p_full_name),
    btrim(p_phone),
    nullif(btrim(coalesce(p_whatsapp, '')), ''),
    nullif(btrim(coalesce(p_email, '')), ''),
    nullif(btrim(coalesce(p_location, '')), ''),
    'website_form'
  )
  returning id into v_contact_id;

  -- Generate a short unique reference code; retry on the unique index.
  for v_attempt in 1..10 loop
    v_request_code := 'IMP-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    begin
      insert into public.import_requests (
        request_code, customer_contact_id, preferred_make, preferred_model,
        min_year, max_year, body_type, fuel_type, transmission, preferred_condition,
        budget_min, budget_max, currency, requirements, status
      )
      values (
        v_request_code, v_contact_id, btrim(p_make), btrim(p_model),
        p_min_year, p_max_year,
        nullif(btrim(coalesce(p_body_type, '')), '')::public.vehicle_body_type,
        nullif(btrim(coalesce(p_fuel_type, '')), '')::public.fuel_type,
        nullif(btrim(coalesce(p_transmission, '')), '')::public.transmission_type,
        nullif(btrim(coalesce(p_condition, '')), '')::public.vehicle_condition,
        p_budget_min, p_budget_max,
        coalesce(nullif(btrim(p_currency), ''), 'KES'),
        nullif(btrim(coalesce(p_requirements, '')), ''),
        'new'
      )
      returning id into v_request_id;
      exit;
    exception when unique_violation then
      if v_attempt = 10 then
        raise;
      end if;
    end;
  end loop;

  insert into public.import_request_activities (import_request_id, activity_type, description, status_after)
  values (v_request_id, 'submitted', 'Import request submitted via website.', 'new');

  update public.import_submission_attempts
     set import_request_id = v_request_id
   where idempotency_key = p_idempotency_key;

  return json_build_object(
    'request_id', v_request_id,
    'request_code', v_request_code,
    'duplicate', false
  );
end;
$$;

revoke execute on function public.create_import_request (
  text, text, text, text, text, text, text, integer, integer,
  text, text, text, text, numeric, numeric, text, text, uuid, text
) from public, anon, authenticated;
grant execute on function public.create_import_request (
  text, text, text, text, text, text, text, integer, integer,
  text, text, text, text, numeric, numeric, text, text, uuid, text
) to service_role;

-- ---------------------------------------------------------------------------
-- 5. RLS hardening.
--    Anonymous: no direct table access at all (insert only via the RPC above).
--    Authenticated active staff: read-only. All writes go through
--    service-role Server Actions guarded by requireAdminUser().
-- ---------------------------------------------------------------------------
alter table public.import_requests enable row level security;
alter table public.import_request_activities enable row level security;

do $$
declare
  p record;
begin
  for p in
    select policyname, tablename
      from pg_policies
     where schemaname = 'public'
       and tablename in ('import_requests', 'import_request_activities')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end;
$$;

create policy staff_read_import_requests
  on public.import_requests
  for select
  to authenticated
  using (public.is_active_staff());

create policy staff_read_import_request_activities
  on public.import_request_activities
  for select
  to authenticated
  using (public.is_active_staff());

revoke all on public.import_requests from anon;
revoke all on public.import_request_activities from anon;
revoke insert, update, delete, truncate on public.import_requests from authenticated;
revoke insert, update, delete, truncate on public.import_request_activities from authenticated;
grant select on public.import_requests to authenticated;
grant select on public.import_request_activities to authenticated;
