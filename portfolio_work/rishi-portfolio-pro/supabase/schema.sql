-- Run this file in Supabase SQL Editor.
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 90),
  subtitle text not null check (char_length(subtitle) between 1 and 140),
  description text not null check (char_length(description) between 1 and 1200),
  technologies text[] not null default '{}',
  github_url text,
  cover_url text,
  evidence_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.portfolio_projects enable row level security;

drop policy if exists "Public can read portfolio projects" on public.portfolio_projects;
create policy "Public can read portfolio projects"
  on public.portfolio_projects for select using (true);

drop policy if exists "Owner can insert own portfolio projects" on public.portfolio_projects;
create policy "Owner can insert own portfolio projects"
  on public.portfolio_projects for insert to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "Owner can update own portfolio projects" on public.portfolio_projects;
create policy "Owner can update own portfolio projects"
  on public.portfolio_projects for update to authenticated
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "Owner can delete own portfolio projects" on public.portfolio_projects;
create policy "Owner can delete own portfolio projects"
  on public.portfolio_projects for delete to authenticated
  using (auth.uid() = owner_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', true, 10485760, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 10485760,
  allowed_mime_types = array['image/png','image/jpeg','image/webp'];

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects for select using (bucket_id = 'portfolio-media');

drop policy if exists "Owner can upload portfolio media to own folder" on storage.objects;
create policy "Owner can upload portfolio media to own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Owner can update portfolio media in own folder" on storage.objects;
create policy "Owner can update portfolio media in own folder"
  on storage.objects for update to authenticated
  using (bucket_id = 'portfolio-media' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'portfolio-media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Owner can delete portfolio media in own folder" on storage.objects;
create policy "Owner can delete portfolio media in own folder"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio-media' and (storage.foldername(name))[1] = auth.uid()::text);


-- Public profile settings (email, phone and profile photo)
create table if not exists public.portfolio_settings (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  phone text not null,
  photo_url text,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_settings enable row level security;

drop policy if exists "Public can read portfolio settings" on public.portfolio_settings;
create policy "Public can read portfolio settings"
on public.portfolio_settings for select using (true);

drop policy if exists "Owner can insert own portfolio settings" on public.portfolio_settings;
create policy "Owner can insert own portfolio settings"
on public.portfolio_settings for insert to authenticated
with check (auth.uid() = owner_id);

drop policy if exists "Owner can update own portfolio settings" on public.portfolio_settings;
create policy "Owner can update own portfolio settings"
on public.portfolio_settings for update to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

-- Full-page content editing (owner-only writes; public reads)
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
