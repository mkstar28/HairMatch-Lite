-- HairMatch Lite — Phase 2B: Gemini Nano Banana Hairstyle Reference Images
-- Run this migration in your Supabase SQL Editor.

create table if not exists public.hairstyle_references (
  slug text primary key,
  hairstyle_id text not null,
  name text not null,
  description text not null,
  prompt text not null,
  model_used text not null,
  storage_path text not null,
  image_url text not null,
  status text not null check (status in ('pending', 'generating', 'succeeded', 'failed')),
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.hairstyle_references enable row level security;

create policy "Anyone can view succeeded hairstyle references"
  on public.hairstyle_references
  for select
  using (status = 'succeeded');

-- Public bucket for catalog hairstyle reference photography (distinct from ai-tryon-private)
insert into storage.buckets (id, name, public)
values ('hairstyle-references', 'hairstyle-references', true)
on conflict (id) do update set public = true;

create policy "Public read access for hairstyle reference images"
  on storage.objects for select
  using (bucket_id = 'hairstyle-references');
