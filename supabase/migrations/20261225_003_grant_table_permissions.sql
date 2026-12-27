-- HairMatch Lite — Grant required schema, table, and function permissions
-- Safe and idempotent: does not recreate tables or modify existing data.
-- Fixes PostgreSQL 42501 (permission denied for table) errors with Supabase PostgREST.

grant usage on schema public to anon, authenticated, service_role;

-- Full access for server-side service_role (bypasses RLS)
grant all on table
  public.user_profiles,
  public.credit_balances,
  public.credit_transactions,
  public.credit_packs,
  public.consent_records,
  public.ai_settings,
  public.ai_generation_requests,
  public.private_image_metadata,
  public.analytics_events,
  public.hairstyle_references
to service_role;

-- Read access for authenticated users (scoped by RLS policies)
grant select on table
  public.user_profiles,
  public.credit_balances,
  public.credit_transactions,
  public.credit_packs,
  public.consent_records,
  public.ai_generation_requests,
  public.private_image_metadata,
  public.hairstyle_references
to authenticated;

-- Public read access for non-sensitive catalog tables (scoped by RLS policies)
grant select on table
  public.credit_packs,
  public.hairstyle_references
to anon;

-- Allow service_role to execute atomic RPC functions
grant execute on function
  public.ensure_user_free_credit(uuid, text, boolean, integer),
  public.reserve_ai_generation(uuid, text, text, text, text, text, integer, numeric, numeric, integer, text),
  public.finalize_ai_generation(uuid, boolean, numeric, integer, text, text, text)
to service_role;
