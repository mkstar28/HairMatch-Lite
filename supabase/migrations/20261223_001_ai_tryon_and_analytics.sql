-- HairMatch Lite — Phase 2 AI Virtual Try-On, Credits, Private Storage & Centralized Analytics
-- Run this migration in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Credit Balances
create table if not exists public.credit_balances (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 0 check (balance >= 0),
  free_credits_allocated integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. Credit Transactions (Prepared for future Razorpay credit packs)
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  delta integer not null,
  reason text not null,
  pack_id text,
  payment_provider text,
  payment_reference text,
  request_id uuid,
  created_at timestamptz not null default now()
);

-- 4. Future Credit Packs Configuration
create table if not exists public.credit_packs (
  id text primary key,
  name text not null,
  credits integer not null check (credits > 0),
  price_inr numeric(10, 2),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.credit_packs (id, name, credits, price_inr, is_active)
values
  ('starter', 'Starter', 3, null, false),
  ('popular', 'Popular', 10, null, false),
  ('pro', 'Pro', 25, null, false)
on conflict (id) do nothing;

-- 5. Consent Records
create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null,
  consent_text_version text not null,
  accepted boolean not null,
  created_at timestamptz not null default now()
);

-- 6. Admin AI Settings (Kill Switch)
create table if not exists public.ai_settings (
  id integer primary key default 1 check (id = 1),
  generations_disabled boolean not null default false,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.ai_settings (id, generations_disabled)
values (1, false)
on conflict (id) do nothing;

-- 7. AI Generation Requests
create table if not exists public.ai_generation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  hairstyle_id text not null,
  hairstyle_name text not null,
  photo_hash text not null,
  provider text not null,
  model text not null,
  status text not null check (status in ('pending', 'processing', 'succeeded', 'failed', 'blocked')),
  credit_cost integer not null default 1,
  estimated_cost_inr numeric(10, 2) not null default 0,
  actual_cost_inr numeric(10, 2),
  duration_ms integer,
  error_code text,
  idempotency_key text,
  original_storage_path text,
  preview_storage_path text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_gen_user_created
  on public.ai_generation_requests (user_id, created_at desc);
create index if not exists idx_ai_gen_cache_lookup
  on public.ai_generation_requests (user_id, hairstyle_id, photo_hash, status, expires_at desc);
create index if not exists idx_ai_gen_created
  on public.ai_generation_requests (created_at desc);

-- 8. Private Image Metadata
create table if not exists public.private_image_metadata (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid references public.ai_generation_requests(id) on delete cascade,
  kind text not null check (kind in ('original', 'preview')),
  storage_path text not null unique,
  mime_type text not null,
  size_bytes integer not null,
  expires_at timestamptz not null,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_private_images_expiry
  on public.private_image_metadata (expires_at) where deleted_at is null;

-- 9. Centralized Analytics Events (Phase 1 & Phase 2)
create table if not exists public.analytics_events (
  event_id uuid primary key default gen_random_uuid(),
  event_name text not null,
  anonymous_visitor_id text not null,
  session_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  hairstyle_id text,
  feature_phase text not null check (feature_phase in ('phase1', 'phase2')),
  environment text not null default 'production' check (environment in ('development', 'staging', 'production')),
  is_demo boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created_env
  on public.analytics_events (environment, created_at desc);
create index if not exists idx_analytics_event_name
  on public.analytics_events (event_name, created_at desc);

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.user_profiles enable row level security;
alter table public.credit_balances enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.credit_packs enable row level security;
alter table public.consent_records enable row level security;
alter table public.ai_settings enable row level security;
alter table public.ai_generation_requests enable row level security;
alter table public.private_image_metadata enable row level security;
alter table public.analytics_events enable row level security;

create policy "Users view own profile" on public.user_profiles
  for select using (auth.uid() = id);

create policy "Users view own credit balance" on public.credit_balances
  for select using (auth.uid() = user_id);

create policy "Users view own credit transactions" on public.credit_transactions
  for select using (auth.uid() = user_id);

create policy "Anyone can view credit packs" on public.credit_packs
  for select using (true);

create policy "Users view own consent records" on public.consent_records
  for select using (auth.uid() = user_id);

create policy "Users view own generation requests" on public.ai_generation_requests
  for select using (auth.uid() = user_id);

create policy "Users view own image metadata" on public.private_image_metadata
  for select using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- Private Storage Bucket: ai-tryon-private
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('ai-tryon-private', 'ai-tryon-private', false)
on conflict (id) do update set public = false;

create policy "Users read own private tryon images"
  on storage.objects for select
  using (
    bucket_id = 'ai-tryon-private'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users delete own private tryon images"
  on storage.objects for delete
  using (
    bucket_id = 'ai-tryon-private'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- -----------------------------------------------------------------------------
-- Atomic RPC 1: Ensure Free Credit for Verified User
-- -----------------------------------------------------------------------------
create or replace function public.ensure_user_free_credit(
  p_user_id uuid,
  p_email text,
  p_email_verified boolean,
  p_free_limit integer default 1
)
returns table (balance integer, free_credits_allocated integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
  v_allocated integer;
begin
  insert into public.user_profiles (id, email, email_verified)
  values (p_user_id, p_email, p_email_verified)
  on conflict (id) do update
    set email = excluded.email,
        email_verified = excluded.email_verified,
        updated_at = now();

  insert into public.credit_balances (user_id, balance, free_credits_allocated)
  values (p_user_id, 0, 0)
  on conflict (user_id) do nothing;

  select cb.balance, cb.free_credits_allocated
  into v_balance, v_allocated
  from public.credit_balances cb
  where cb.user_id = p_user_id
  for update;

  if p_email_verified and v_allocated = 0 and p_free_limit > 0 then
    update public.credit_balances
    set balance = balance + p_free_limit,
        free_credits_allocated = p_free_limit,
        updated_at = now()
    where user_id = p_user_id
    returning credit_balances.balance, credit_balances.free_credits_allocated
    into v_balance, v_allocated;

    insert into public.credit_transactions (user_id, delta, reason)
    values (p_user_id, p_free_limit, 'free_preview_allocation');
  end if;

  return query select v_balance, v_allocated;
end;
$$;

-- -----------------------------------------------------------------------------
-- Atomic RPC 2: Reserve Credit, Check Daily Limit & Monthly Budget
-- -----------------------------------------------------------------------------
create or replace function public.reserve_ai_generation(
  p_user_id uuid,
  p_hairstyle_id text,
  p_hairstyle_name text,
  p_photo_hash text,
  p_provider text,
  p_model text,
  p_daily_limit integer,
  p_monthly_budget_inr numeric,
  p_estimated_cost_inr numeric,
  p_retention_hours integer,
  p_idempotency_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_disabled boolean;
  v_balance integer;
  v_daily_count integer;
  v_monthly_spend numeric;
  v_cached record;
  v_in_flight record;
  v_request_id uuid;
  v_expires_at timestamptz;
begin
  -- Serialize budget & daily limit checks safely
  perform pg_advisory_xact_lock(hashtext('hairmatch_ai_global_budget'));

  select generations_disabled into v_disabled
  from public.ai_settings
  where id = 1;

  if coalesce(v_disabled, false) then
    return jsonb_build_object('ok', false, 'reason', 'disabled');
  end if;

  -- Reuse unexpired cached generation for the same user, hairstyle, and photo
  select id, original_storage_path, preview_storage_path, expires_at
  into v_cached
  from public.ai_generation_requests
  where user_id = p_user_id
    and hairstyle_id = p_hairstyle_id
    and photo_hash = p_photo_hash
    and status = 'succeeded'
    and expires_at > now()
    and original_storage_path is not null
    and preview_storage_path is not null
  order by created_at desc
  limit 1;

  if found then
    select balance into v_balance from public.credit_balances where user_id = p_user_id;
    return jsonb_build_object(
      'ok', true,
      'cached', true,
      'request_id', v_cached.id,
      'original_storage_path', v_cached.original_storage_path,
      'preview_storage_path', v_cached.preview_storage_path,
      'expires_at', v_cached.expires_at,
      'remaining_credits', coalesce(v_balance, 0)
    );
  end if;

  -- Prevent concurrent duplicate clicks from the same user
  if p_idempotency_key is not null then
    select id into v_in_flight
    from public.ai_generation_requests
    where user_id = p_user_id
      and idempotency_key = p_idempotency_key
      and status in ('pending', 'processing')
    limit 1;

    if found then
      return jsonb_build_object('ok', false, 'reason', 'duplicate_in_flight');
    end if;
  end if;

  -- Lock user credit row
  select balance into v_balance
  from public.credit_balances
  where user_id = p_user_id
  for update;

  if coalesce(v_balance, 0) < 1 then
    return jsonb_build_object('ok', false, 'reason', 'insufficient_credits', 'remaining_credits', 0);
  end if;

  -- Check daily global limit (UTC day)
  select count(*) into v_daily_count
  from public.ai_generation_requests
  where created_at >= date_trunc('day', now())
    and status in ('processing', 'succeeded', 'failed');

  if v_daily_count >= p_daily_limit then
    return jsonb_build_object('ok', false, 'reason', 'daily_limit_reached');
  end if;

  -- Check monthly budget (including in-flight reservations)
  select coalesce(sum(coalesce(actual_cost_inr, estimated_cost_inr)), 0)
  into v_monthly_spend
  from public.ai_generation_requests
  where created_at >= date_trunc('month', now())
    and status in ('processing', 'succeeded', 'failed');

  if (v_monthly_spend + p_estimated_cost_inr) > p_monthly_budget_inr then
    return jsonb_build_object('ok', false, 'reason', 'monthly_budget_exhausted');
  end if;

  -- Reserve 1 credit atomically
  update public.credit_balances
  set balance = balance - 1,
      updated_at = now()
  where user_id = p_user_id
  returning balance into v_balance;

  v_expires_at := now() + make_interval(hours => p_retention_hours);

  insert into public.ai_generation_requests (
    user_id, hairstyle_id, hairstyle_name, photo_hash, provider, model,
    status, credit_cost, estimated_cost_inr, idempotency_key, expires_at
  )
  values (
    p_user_id, p_hairstyle_id, p_hairstyle_name, p_photo_hash, p_provider, p_model,
    'processing', 1, p_estimated_cost_inr, p_idempotency_key, v_expires_at
  )
  returning id into v_request_id;

  insert into public.credit_transactions (user_id, delta, reason, request_id)
  values (p_user_id, -1, 'ai_preview_reserved', v_request_id);

  return jsonb_build_object(
    'ok', true,
    'cached', false,
    'request_id', v_request_id,
    'expires_at', v_expires_at,
    'remaining_credits', v_balance
  );
end;
$$;

-- -----------------------------------------------------------------------------
-- Atomic RPC 3: Finalize Generation (Record Cost or Refund Credit on Failure)
-- -----------------------------------------------------------------------------
create or replace function public.finalize_ai_generation(
  p_request_id uuid,
  p_success boolean,
  p_actual_cost_inr numeric,
  p_duration_ms integer,
  p_original_path text default null,
  p_preview_path text default null,
  p_error_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req record;
  v_balance integer;
begin
  select * into v_req
  from public.ai_generation_requests
  where id = p_request_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  if v_req.status <> 'processing' then
    select balance into v_balance from public.credit_balances where user_id = v_req.user_id;
    return jsonb_build_object('ok', true, 'already_finalized', true, 'remaining_credits', coalesce(v_balance, 0));
  end if;

  if p_success then
    update public.ai_generation_requests
    set status = 'succeeded',
        actual_cost_inr = p_actual_cost_inr,
        duration_ms = p_duration_ms,
        original_storage_path = p_original_path,
        preview_storage_path = p_preview_path,
        updated_at = now()
    where id = p_request_id;

    select balance into v_balance from public.credit_balances where user_id = v_req.user_id;
  else
    update public.ai_generation_requests
    set status = 'failed',
        actual_cost_inr = p_actual_cost_inr,
        duration_ms = p_duration_ms,
        error_code = p_error_code,
        updated_at = now()
    where id = p_request_id;

    -- Refund the reserved credit atomically
    update public.credit_balances
    set balance = balance + v_req.credit_cost,
        updated_at = now()
    where user_id = v_req.user_id
    returning balance into v_balance;

    insert into public.credit_transactions (user_id, delta, reason, request_id)
    values (v_req.user_id, v_req.credit_cost, 'ai_preview_failed_refund', p_request_id);
  end if;

  return jsonb_build_object(
    'ok', true,
    'remaining_credits', coalesce(v_balance, 0)
  );
end;
$$;


-- Security hardening: restrict privileged RPCs to backend service role

REVOKE ALL ON FUNCTION public.ensure_user_free_credit(
  uuid, text, boolean, integer
) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.reserve_ai_generation(
  uuid, text, text, text, text, text,
  integer, numeric, numeric, integer, text
) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.finalize_ai_generation(
  uuid, boolean, numeric, integer, text, text, text
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.ensure_user_free_credit(
  uuid, text, boolean, integer
) TO service_role;

GRANT EXECUTE ON FUNCTION public.reserve_ai_generation(
  uuid, text, text, text, text, text,
  integer, numeric, numeric, integer, text
) TO service_role;

GRANT EXECUTE ON FUNCTION public.finalize_ai_generation(
  uuid, boolean, numeric, integer, text, text, text
) TO service_role;

