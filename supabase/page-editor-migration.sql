-- Run this once in Supabase SQL Editor to enable full-page portfolio editing.
create table if not exists public.portfolio_content (
  id text primary key,
  content jsonb not null default '{}'::jsonb,
  owner_id uuid not null references auth.users(id) on delete cascade,
  updated_at timestamptz not null default now()
);
alter table public.portfolio_content enable row level security;
drop policy if exists "Public can read portfolio content" on public.portfolio_content;
create policy "Public can read portfolio content" on public.portfolio_content for select using (true);
drop policy if exists "Owner can insert portfolio content" on public.portfolio_content;
create policy "Owner can insert portfolio content" on public.portfolio_content for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Owner can update portfolio content" on public.portfolio_content;
create policy "Owner can update portfolio content" on public.portfolio_content for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
