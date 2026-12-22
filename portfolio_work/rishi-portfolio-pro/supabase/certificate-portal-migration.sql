-- Certificate upload portal migration. Safe to run once or rerun.
create table if not exists public.portfolio_certificates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  issuer text,
  issue_date text,
  file_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on public.portfolio_certificates to anon, authenticated;
grant insert, update, delete on public.portfolio_certificates to authenticated;
alter table public.portfolio_certificates enable row level security;

drop policy if exists "Public can read portfolio certificates" on public.portfolio_certificates;
create policy "Public can read portfolio certificates" on public.portfolio_certificates for select to anon, authenticated using (true);
drop policy if exists "Owner can insert portfolio certificates" on public.portfolio_certificates;
create policy "Owner can insert portfolio certificates" on public.portfolio_certificates for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Owner can update portfolio certificates" on public.portfolio_certificates;
create policy "Owner can update portfolio certificates" on public.portfolio_certificates for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Owner can delete portfolio certificates" on public.portfolio_certificates;
create policy "Owner can delete portfolio certificates" on public.portfolio_certificates for delete to authenticated using (auth.uid() = owner_id);

-- Ensure the existing portfolio media bucket accepts certificate documents as well as images.
update storage.buckets set file_size_limit = 10485760, allowed_mime_types = array['application/pdf','image/png','image/jpeg','image/webp']
where id = 'portfolio-media';
