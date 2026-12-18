-- Run this in Supabase SQL Editor. Create your admin user in Authentication first.
create extension if not exists pgcrypto;
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(), title text not null, organization text not null,
  category text not null, funding text not null default 'Not specified', country text not null default 'Global',
  age_min integer, age_max integer, deadline date, summary text not null, description text not null,
  official_url text not null, image_url text, requirements jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint valid_age_range check (age_min is null or age_max is null or age_min <= age_max)
);
alter table public.opportunities enable row level security;
drop policy if exists "Public reads published opportunities" on public.opportunities;
create policy "Public reads published opportunities" on public.opportunities for select using (status = 'published');
create table if not exists public.discover_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.discover_admins enable row level security;
drop policy if exists "Admins read own admin record" on public.discover_admins;
create policy "Admins read own admin record" on public.discover_admins for select to authenticated using (user_id = auth.uid());
create or replace function public.is_discover_admin() returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.discover_admins where user_id = auth.uid()); $$;
grant execute on function public.is_discover_admin() to authenticated, anon;
drop policy if exists "Admins manage opportunities" on public.opportunities;
create policy "Admins manage opportunities" on public.opportunities for all to authenticated using (public.is_discover_admin()) with check (public.is_discover_admin());
-- Add your admin user's UUID: insert into public.discover_admins(user_id) values ('YOUR-AUTH-USER-UUID');
