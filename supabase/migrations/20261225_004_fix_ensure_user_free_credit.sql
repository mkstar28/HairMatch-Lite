-- HairMatch Lite — Fix ambiguous column reference "balance" (42702)
-- Safe and idempotent: updates only the ensure_user_free_credit RPC function.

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
    update public.credit_balances as cb
    set balance = cb.balance + p_free_limit,
        free_credits_allocated = p_free_limit,
        updated_at = now()
    where cb.user_id = p_user_id
    returning cb.balance, cb.free_credits_allocated
    into v_balance, v_allocated;

    insert into public.credit_transactions (user_id, delta, reason)
    values (p_user_id, p_free_limit, 'free_preview_allocation');
  end if;

  return query select v_balance, v_allocated;
end;
$$;

grant execute on function
  public.ensure_user_free_credit(uuid, text, boolean, integer)
to service_role;
