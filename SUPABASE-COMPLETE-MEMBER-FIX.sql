-- SDF IS: SAFE COMPLETE MEMBER CMS SCHEMA AND POLICIES
-- Run in Supabase > SQL Editor > Database (not Logs).
-- This script preserves all existing rows and your existing admin account.
-- Do not paste your service_role key into the website.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create or replace function public.is_sdf_admin()
returns boolean language sql stable security definer set search_path=''
as $$ select exists (select 1 from public.admin_users where user_id=(select auth.uid())) $$;
revoke all on function public.is_sdf_admin() from public;
grant execute on function public.is_sdf_admin() to authenticated;

create table if not exists public.team_members (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 role text,
 group_name text not null default 'Active',
 bio text,
 image_url text,
 instagram_url text,
 sort_order integer default 0,
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.team_members add column if not exists name text;
alter table public.team_members add column if not exists role text;
alter table public.team_members add column if not exists group_name text default 'Active';
alter table public.team_members add column if not exists bio text;
alter table public.team_members add column if not exists image_url text;
alter table public.team_members add column if not exists instagram_url text;
alter table public.team_members add column if not exists sort_order integer default 0;
alter table public.team_members add column if not exists published boolean default false;
alter table public.team_members add column if not exists created_at timestamptz default now();
alter table public.team_members enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "sdf admin self read" on public.admin_users;
create policy "sdf admin self read" on public.admin_users
for select to authenticated using (user_id=(select auth.uid()));

drop policy if exists "sdf public published members" on public.team_members;
create policy "sdf public published members" on public.team_members
for select to anon,authenticated using (published=true);

drop policy if exists "sdf admin members select" on public.team_members;
create policy "sdf admin members select" on public.team_members
for select to authenticated using ((select public.is_sdf_admin()));

drop policy if exists "sdf admin members insert" on public.team_members;
create policy "sdf admin members insert" on public.team_members
for insert to authenticated with check ((select public.is_sdf_admin()));

drop policy if exists "sdf admin members update" on public.team_members;
create policy "sdf admin members update" on public.team_members
for update to authenticated using ((select public.is_sdf_admin()))
with check ((select public.is_sdf_admin()));

drop policy if exists "sdf admin members delete" on public.team_members;
create policy "sdf admin members delete" on public.team_members
for delete to authenticated using ((select public.is_sdf_admin()));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('site-media','site-media',true,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true,file_size_limit=10485760,
allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "sdf admin media upload" on storage.objects;
create policy "sdf admin media upload" on storage.objects
for insert to authenticated with check(bucket_id='site-media' and (select public.is_sdf_admin()));

drop policy if exists "sdf admin media update" on storage.objects;
create policy "sdf admin media update" on storage.objects
for update to authenticated using(bucket_id='site-media' and (select public.is_sdf_admin()))
with check(bucket_id='site-media' and (select public.is_sdf_admin()));

drop policy if exists "sdf admin media delete" on storage.objects;
create policy "sdf admin media delete" on storage.objects
for delete to authenticated using(bucket_id='site-media' and (select public.is_sdf_admin()));

-- Verification: shows the number of existing members without modifying them.
select count(*) as total_members,
 count(*) filter (where published=true) as published_members
from public.team_members;
