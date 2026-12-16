-- Run once in Supabase SQL Editor. This script does not create admin accounts.
create extension if not exists pgcrypto;
create table if not exists public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create or replace function public.is_sdf_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.admin_users where user_id = (select auth.uid())) $$;
revoke all on function public.is_sdf_admin() from public;
grant execute on function public.is_sdf_admin() to authenticated, anon;
create table if not exists public.events(id uuid primary key default gen_random_uuid(),title text not null,description text,event_date timestamptz,venue text,registration_url text,image_url text,published boolean not null default false,created_at timestamptz not null default now());
create table if not exists public.team_members(id uuid primary key default gen_random_uuid(),name text not null,role text,group_name text not null default 'Active',bio text,image_url text,sort_order integer default 0,published boolean not null default false,created_at timestamptz not null default now());
create table if not exists public.news(id uuid primary key default gen_random_uuid(),title text not null,body text,image_url text,published boolean not null default false,created_at timestamptz not null default now());
create table if not exists public.gallery(id uuid primary key default gen_random_uuid(),title text not null,description text,image_url text,published boolean not null default false,created_at timestamptz not null default now());
create table if not exists public.societies(id uuid primary key default gen_random_uuid(),name text not null,subtitle text,description text,link_url text,image_url text,published boolean not null default false,created_at timestamptz not null default now());
create table if not exists public.faqs(id uuid primary key default gen_random_uuid(),question text not null,answer text not null,sort_order integer default 0,published boolean not null default false,created_at timestamptz not null default now());
create table if not exists public.site_content(id uuid primary key default gen_random_uuid(),key text unique not null,value text,created_at timestamptz not null default now());
create table if not exists public.messages(id uuid primary key default gen_random_uuid(),name text not null,email text not null,message text not null,status text not null default 'new',created_at timestamptz not null default now());

do $$ declare t text; begin foreach t in array array['admin_users','events','team_members','news','gallery','societies','faqs','site_content','messages'] loop execute format('alter table public.%I enable row level security',t); execute format('drop policy if exists "admin all" on public.%I',t); execute format('create policy "admin all" on public.%I for all to authenticated using ((select public.is_sdf_admin())) with check ((select public.is_sdf_admin()))',t); end loop; end $$;

do $$ declare t text; begin foreach t in array array['events','team_members','news','gallery','societies','faqs'] loop execute format('drop policy if exists "public published read" on public.%I',t); execute format('create policy "public published read" on public.%I for select to anon,authenticated using (published = true)',t); end loop; end $$;
drop policy if exists "public settings read" on public.site_content;
create policy "public settings read" on public.site_content for select to anon,authenticated using (true);
drop policy if exists "public contact submit" on public.messages;
create policy "public contact submit" on public.messages for insert to anon,authenticated with check (length(trim(name)) between 1 and 120 and length(trim(email)) between 3 and 254 and length(trim(message)) between 1 and 5000 and status='new');
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('site-media','site-media',true,10485760,array['image/jpeg','image/png','image/webp','image/gif']) on conflict(id) do update set public=true,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "admin upload media" on storage.objects;
create policy "admin upload media" on storage.objects for insert to authenticated with check(bucket_id='site-media' and (select public.is_sdf_admin()));
drop policy if exists "admin edit media" on storage.objects;
create policy "admin edit media" on storage.objects for update to authenticated using(bucket_id='site-media' and (select public.is_sdf_admin())) with check(bucket_id='site-media' and (select public.is_sdf_admin()));
drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects for delete to authenticated using(bucket_id='site-media' and (select public.is_sdf_admin()));
