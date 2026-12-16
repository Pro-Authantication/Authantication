create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null check (char_length(purpose) between 2 and 120),
  notice_version text not null check (char_length(notice_version) between 1 and 40),
  granted boolean not null,
  source_application text check (source_application is null or char_length(source_application) <= 120),
  recorded_at timestamptz not null default now()
);
create index if not exists consent_records_user_purpose_idx on public.consent_records (user_id, purpose, recorded_at desc);
create table if not exists public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_type text not null check (request_type in ('access', 'correction', 'erasure', 'withdraw_consent', 'grievance')),
  details text check (details is null or char_length(details) <= 2000),
  status text not null default 'submitted' check (status in ('submitted', 'in_review', 'completed', 'rejected')),
  submitted_at timestamptz not null default now()
);
create index if not exists privacy_requests_user_submitted_idx on public.privacy_requests (user_id, submitted_at desc);
alter table public.profiles enable row level security;
alter table public.consent_records enable row level security;
alter table public.privacy_requests enable row level security;
drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users can read their own consent records" on public.consent_records;
create policy "Users can read their own consent records" on public.consent_records for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can add their own consent records" on public.consent_records;
create policy "Users can add their own consent records" on public.consent_records for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can read their own privacy requests" on public.privacy_requests;
create policy "Users can read their own privacy requests" on public.privacy_requests for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can submit their own privacy requests" on public.privacy_requests;
create policy "Users can submit their own privacy requests" on public.privacy_requests for insert to authenticated with check ((select auth.uid()) = user_id);
revoke all on public.profiles from anon, public;
revoke all on public.consent_records from anon, public;
revoke all on public.privacy_requests from anon, public;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.consent_records to authenticated;
grant select, insert on public.privacy_requests to authenticated;
comment on table public.profiles is 'Minimal profile data linked to Supabase Auth users. Authorization must rely on verified auth claims, not user-editable metadata.';
comment on table public.consent_records is 'Append-only purpose-specific consent choice history. A privacy notice acknowledgement must not be misrepresented as consent.';
comment on table public.privacy_requests is 'User-submitted privacy and grievance requests. Fulfilment requires a separately authorized administrative process.';
