-- HairMatch Lite — Daily IST Free Credit Allowance & Admin Testing Allowance
-- Safe, non-destructive, idempotent migration.
-- Preserves existing `credit_balances.balance` (paid/bonus credits) and all generation history.

-- 1. Add non-accumulating daily free credit tracking columns to credit_balances
alter table public.credit_balances
  add column if not exists daily_free_balance integer not null default 0 check (daily_free_balance >= 0),
  add column if not exists daily_reset_date_ist date;

-- 2. Track whether a request used daily_free or paid credits for exact refunds
alter table public.ai_generation_requests
  add column if not exists credit_source text not null default 'daily_free'
  check (credit_source in ('daily_free', 'paid'));

-- 3. Drop old 4-param overload cleanly so PostgREST has a single unambiguous signature
drop function if exists public.ensure_user_free_credit(uuid, text, boolean, integer);

-- Update ensure_user_free_credit:
--    - Resets daily_free_balance at 12:00 AM Asia/Kolkata (IST)
--    - Regular verified user: 1 free credit/day (non-accumulating)
--    - Admin user: 20 free credits/day (non-accumulating)
--    - Paid credits in `balance` are preserved untouched
create or replace function public.ensure_user_free_credit(
  p_user_id uuid,
  p_email text,
  p_email_verified boolean,
  p_free_limit integer default 1,
  p_is_admin boolean default false,
  p_admin_daily_limit integer default 20
)
returns table (
  balance integer,
  daily_free_balance integer,
  daily_limit integer,
  daily_reset_date_ist date,
  free_credits_allocated integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today_ist date := (now() at time zone 'Asia/Kolkata')::date;
  v_role text;
  v_effective_limit integer;
  v_paid_balance integer;
  v_daily_balance integer;
  v_reset_date date;
  v_allocated integer;
begin
  insert into public.user_profiles (id, email, email_verified, role)
  values (
    p_user_id,
    p_email,
    p_email_verified,
    case when p_is_admin then 'admin' else 'customer' end
  )
  on conflict (id) do update
    set email = excluded.email,
        email_verified = excluded.email_verified,
        role = case
          when p_is_admin or public.user_profiles.role = 'admin' then 'admin'
          else 'customer'
        end,
        updated_at = now();

  select up.role into v_role
  from public.user_profiles up
  where up.id = p_user_id;

  v_effective_limit := case
    when v_role = 'admin' then greatest(1, p_admin_daily_limit)
    else greatest(0, p_free_limit)
  end;

  insert into public.credit_balances (
    user_id, balance, daily_free_balance, daily_reset_date_ist, free_credits_allocated
  )
  values (p_user_id, 0, 0, null, 0)
  on conflict (user_id) do nothing;

  select
    cb.balance,
    cb.daily_free_balance,
    cb.daily_reset_date_ist,
    cb.free_credits_allocated
  into v_paid_balance, v_daily_balance, v_reset_date, v_allocated
  from public.credit_balances cb
  where cb.user_id = p_user_id
  for update;

  -- Grant/reset daily free allowance once per IST calendar day (never accumulates)
  if p_email_verified and (v_reset_date is null or v_reset_date < v_today_ist) then
    update public.credit_balances as cb
    set daily_free_balance = v_effective_limit,
        daily_reset_date_ist = v_today_ist,
        free_credits_allocated = cb.free_credits_allocated + v_effective_limit,
        updated_at = now()
    where cb.user_id = p_user_id
    returning
      cb.balance,
      cb.daily_free_balance,
      cb.daily_reset_date_ist,
      cb.free_credits_allocated
    into v_paid_balance, v_daily_balance, v_reset_date, v_allocated;

    insert into public.credit_transactions (user_id, delta, reason)
    values (
      p_user_id,
      v_effective_limit,
      case when v_role = 'admin' then 'admin_daily_reset' else 'daily_free_reset' end
    );
  end if;

  return query
  select
    v_paid_balance,
    v_daily_balance,
    v_effective_limit,
    v_reset_date,
    v_allocated;
end;
$$;

-- 4. Drop old 11-param overload cleanly
drop function if exists public.reserve_ai_generation(uuid, text, text, text, text, text, integer, numeric, numeric, integer, text);

-- Update reserve_ai_generation:
--    - Atomically resets daily_free_balance if IST date rolled over
--    - Consumes daily_free_balance first, then paid `balance`
--    - Enforces daily global limit (bypassed for admin testing) & monthly budget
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
  p_idempotency_key text default null,
  p_is_admin boolean default false,
  p_user_daily_limit integer default 1
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today_ist date := (now() at time zone 'Asia/Kolkata')::date;
  v_disabled boolean;
  v_paid_balance integer;
  v_daily_balance integer;
  v_reset_date date;
  v_daily_count integer;
  v_monthly_spend numeric;
  v_cached record;
  v_in_flight record;
  v_request_id uuid;
  v_expires_at timestamptz;
  v_credit_source text;
  v_effective_limit integer;
begin
  perform pg_advisory_xact_lock(hashtext('hairmatch_ai_global_budget'));

  select generations_disabled into v_disabled
  from public.ai_settings
  where id = 1;

  if coalesce(v_disabled, false) then
    return jsonb_build_object('ok', false, 'reason', 'disabled');
  end if;

  -- Reuse unexpired cached generation for same user, hairstyle, and photo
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
    select cb.balance, cb.daily_free_balance
    into v_paid_balance, v_daily_balance
    from public.credit_balances cb
    where cb.user_id = p_user_id;

    return jsonb_build_object(
      'ok', true,
      'cached', true,
      'request_id', v_cached.id,
      'original_storage_path', v_cached.original_storage_path,
      'preview_storage_path', v_cached.preview_storage_path,
      'expires_at', v_cached.expires_at,
      'remaining_credits', coalesce(v_daily_balance, 0) + coalesce(v_paid_balance, 0),
      'daily_free_credits', coalesce(v_daily_balance, 0),
      'paid_credits', coalesce(v_paid_balance, 0)
    );
  end if;

  -- Prevent concurrent duplicate clicks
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
  select cb.balance, cb.daily_free_balance, cb.daily_reset_date_ist
  into v_paid_balance, v_daily_balance, v_reset_date
  from public.credit_balances cb
  where cb.user_id = p_user_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'insufficient_credits', 'remaining_credits', 0);
  end if;

  -- Reset daily allowance if IST date rolled over
  v_effective_limit := greatest(0, p_user_daily_limit);
  if v_reset_date is null or v_reset_date < v_today_ist then
    update public.credit_balances as cb
    set daily_free_balance = v_effective_limit,
        daily_reset_date_ist = v_today_ist,
        updated_at = now()
    where cb.user_id = p_user_id
    returning cb.daily_free_balance into v_daily_balance;
  end if;

  if coalesce(v_daily_balance, 0) >= 1 then
    v_credit_source := 'daily_free';
  elsif coalesce(v_paid_balance, 0) >= 1 then
    v_credit_source := 'paid';
  else
    return jsonb_build_object(
      'ok', false,
      'reason', 'insufficient_credits',
      'remaining_credits', 0,
      'daily_free_credits', 0,
      'paid_credits', coalesce(v_paid_balance, 0)
    );
  end if;

  -- Check daily global limit (IST day) for non-admin users
  if not p_is_admin then
    select count(*) into v_daily_count
    from public.ai_generation_requests
    where (created_at at time zone 'Asia/Kolkata')::date = v_today_ist
      and status in ('processing', 'succeeded', 'failed');

    if v_daily_count >= p_daily_limit then
      return jsonb_build_object('ok', false, 'reason', 'daily_limit_reached');
    end if;
  end if;

  -- Check monthly budget (IST month)
  select coalesce(sum(coalesce(actual_cost_inr, estimated_cost_inr)), 0)
  into v_monthly_spend
  from public.ai_generation_requests
  where date_trunc('month', created_at at time zone 'Asia/Kolkata') =
        date_trunc('month', now() at time zone 'Asia/Kolkata')
    and status in ('processing', 'succeeded', 'failed');

  if (v_monthly_spend + p_estimated_cost_inr) > p_monthly_budget_inr then
    return jsonb_build_object('ok', false, 'reason', 'monthly_budget_exhausted');
  end if;

  -- Deduct 1 credit atomically from the chosen bucket
  if v_credit_source = 'daily_free' then
    update public.credit_balances as cb
    set daily_free_balance = cb.daily_free_balance - 1,
        updated_at = now()
    where cb.user_id = p_user_id
    returning cb.daily_free_balance, cb.balance into v_daily_balance, v_paid_balance;
  else
    update public.credit_balances as cb
    set balance = cb.balance - 1,
        updated_at = now()
    where cb.user_id = p_user_id
    returning cb.daily_free_balance, cb.balance into v_daily_balance, v_paid_balance;
  end if;

  v_expires_at := now() + make_interval(hours => p_retention_hours);

  insert into public.ai_generation_requests (
    user_id, hairstyle_id, hairstyle_name, photo_hash, provider, model,
    status, credit_cost, credit_source, estimated_cost_inr, idempotency_key, expires_at
  )
  values (
    p_user_id, p_hairstyle_id, p_hairstyle_name, p_photo_hash, p_provider, p_model,
    'processing', 1, v_credit_source, p_estimated_cost_inr, p_idempotency_key, v_expires_at
  )
  returning id into v_request_id;

  insert into public.credit_transactions (user_id, delta, reason, request_id)
  values (
    p_user_id,
    -1,
    case when v_credit_source = 'daily_free' then 'daily_free_reserved' else 'paid_credit_reserved' end,
    v_request_id
  );

  return jsonb_build_object(
    'ok', true,
    'cached', false,
    'request_id', v_request_id,
    'expires_at', v_expires_at,
    'remaining_credits', coalesce(v_daily_balance, 0) + coalesce(v_paid_balance, 0),
    'daily_free_credits', coalesce(v_daily_balance, 0),
    'paid_credits', coalesce(v_paid_balance, 0)
  );
end;
$$;

-- 5. Update finalize_ai_generation:
--    - Restores credit to exact bucket (`daily_free_balance` or `balance`) on failure
--    - Prevents duplicate refunds via FOR UPDATE + status <> 'processing' guard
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
  v_paid_balance integer;
  v_daily_balance integer;
begin
  select * into v_req
  from public.ai_generation_requests
  where id = p_request_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  if v_req.status <> 'processing' then
    select cb.balance, cb.daily_free_balance
    into v_paid_balance, v_daily_balance
    from public.credit_balances cb
    where cb.user_id = v_req.user_id;

    return jsonb_build_object(
      'ok', true,
      'already_finalized', true,
      'remaining_credits', coalesce(v_daily_balance, 0) + coalesce(v_paid_balance, 0),
      'daily_free_credits', coalesce(v_daily_balance, 0),
      'paid_credits', coalesce(v_paid_balance, 0)
    );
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

    select cb.balance, cb.daily_free_balance
    into v_paid_balance, v_daily_balance
    from public.credit_balances cb
    where cb.user_id = v_req.user_id;
  else
    update public.ai_generation_requests
    set status = 'failed',
        actual_cost_inr = p_actual_cost_inr,
        duration_ms = p_duration_ms,
        error_code = p_error_code,
        updated_at = now()
    where id = p_request_id;

    if v_req.credit_source = 'paid' then
      update public.credit_balances as cb
      set balance = cb.balance + v_req.credit_cost,
          updated_at = now()
      where cb.user_id = v_req.user_id
      returning cb.balance, cb.daily_free_balance into v_paid_balance, v_daily_balance;
    else
      update public.credit_balances as cb
      set daily_free_balance = cb.daily_free_balance + v_req.credit_cost,
          updated_at = now()
      where cb.user_id = v_req.user_id
      returning cb.balance, cb.daily_free_balance into v_paid_balance, v_daily_balance;
    end if;

    insert into public.credit_transactions (user_id, delta, reason, request_id)
    values (v_req.user_id, v_req.credit_cost, 'ai_preview_failed_refund', p_request_id);
  end if;

  return jsonb_build_object(
    'ok', true,
    'remaining_credits', coalesce(v_daily_balance, 0) + coalesce(v_paid_balance, 0),
    'daily_free_credits', coalesce(v_daily_balance, 0),
    'paid_credits', coalesce(v_paid_balance, 0)
  );
end;
$$;

-- Restrict RPC execution strictly to server-side service_role
revoke all on function public.ensure_user_free_credit(uuid, text, boolean, integer, boolean, integer) from public, anon, authenticated;
grant execute on function public.ensure_user_free_credit(uuid, text, boolean, integer, boolean, integer) to service_role;

revoke all on function public.reserve_ai_generation(uuid, text, text, text, text, text, integer, numeric, numeric, integer, text, boolean, integer) from public, anon, authenticated;
grant execute on function public.reserve_ai_generation(uuid, text, text, text, text, text, integer, numeric, numeric, integer, text, boolean, integer) to service_role;

revoke all on function public.finalize_ai_generation(uuid, boolean, numeric, integer, text, text, text) from public, anon, authenticated;
grant execute on function public.finalize_ai_generation(uuid, boolean, numeric, integer, text, text, text) to service_role;

-- 6. Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
