-- Faithful Journey Church International: run this whole file in Supabase → SQL Editor.
create table if not exists public.profiles(id uuid primary key references auth.users on delete cascade, email text, full_name text, role text not null default 'member' check(role in('member','editor','admin')), created_at timestamptz default now());
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,email,full_name) values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name','')) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in('admin','editor')) $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin') $$;

create table if not exists public.sermons(id bigint generated always as identity primary key,title text not null,speaker text,series text,topic text,scripture text,date date,video_url text,audio_url text,notes_url text,description text,published boolean default true,created_at timestamptz default now());
create table if not exists public.events(id bigint generated always as identity primary key,title text not null,category text,event_date timestamptz,location text,description text,capacity int,published boolean default true,created_at timestamptz default now());
create table if not exists public.ministries(id bigint generated always as identity primary key,slug text unique not null,name text not null,short text,vision text,about text,objectives text[],activities text[],meets text,leader_name text,leader_title text,leader_bio text,leader_phone text,leader_email text,leader_photo_url text,sort_order int default 0,published boolean default true,created_at timestamptz default now());
create table if not exists public.testimonies(id bigint generated always as identity primary key,name text not null,category text,format text,content text not null,public_ok boolean default false,status text default 'pending',created_at timestamptz default now());
create table if not exists public.prayer_requests(id bigint generated always as identity primary key,name text,email text,category text,content text not null,confidential boolean default false,prayed_count int default 0,status text default 'open',created_at timestamptz default now());
create table if not exists public.contact_messages(id bigint generated always as identity primary key,name text,email text,phone text,subject text,message text,status text default 'new',created_at timestamptz default now());
create table if not exists public.newsletter_subscribers(id bigint generated always as identity primary key,email text unique not null,created_at timestamptz default now());
create table if not exists public.event_registrations(id bigint generated always as identity primary key,event_title text,name text,email text,phone text,volunteer boolean default false,checkin_token text,checked_in boolean default false,created_at timestamptz default now());
create table if not exists public.ministry_signups(id bigint generated always as identity primary key,ministry_slug text,name text,email text,phone text,involvement text,status text default 'pending',notes text,created_at timestamptz default now());
create table if not exists public.membership_registrations(id bigint generated always as identity primary key,first_name text,last_name text,phone text,email text,country text,attending_since text,baptized text,ministry_interest text,notes text,status text default 'pending',created_at timestamptz default now());
create table if not exists public.donations(id bigint generated always as identity primary key,donor_name text,donor_email text,amount_kes numeric,fund text,method text,phone text,recurring boolean default false,status text default 'pending',created_at timestamptz default now());
create table if not exists public.site_settings(key text primary key,value jsonb);

do $$ declare t text; begin
foreach t in array array['sermons','events','ministries','testimonies','prayer_requests','contact_messages','newsletter_subscribers','event_registrations','ministry_signups','membership_registrations','donations','site_settings'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('drop policy if exists staff_all on public.%I',t);
 execute format('create policy staff_all on public.%I for all using(public.is_staff()) with check(public.is_staff())',t);
end loop; end $$;
alter table public.profiles enable row level security;
drop policy if exists p_read on public.profiles; create policy p_read on public.profiles for select using(id=auth.uid() or public.is_staff());
drop policy if exists p_admin on public.profiles; create policy p_admin on public.profiles for update using(public.is_admin()) with check(public.is_admin());

-- public (visitor) access
do $$ begin
drop policy if exists pub_read on public.sermons; create policy pub_read on public.sermons for select using(published);
drop policy if exists pub_read on public.events; create policy pub_read on public.events for select using(published);
drop policy if exists pub_read on public.ministries; create policy pub_read on public.ministries for select using(published);
drop policy if exists pub_read on public.testimonies; create policy pub_read on public.testimonies for select using(status='approved');
drop policy if exists pub_read on public.prayer_requests; create policy pub_read on public.prayer_requests for select using(confidential=false and status<>'hidden');
drop policy if exists pub_read on public.site_settings; create policy pub_read on public.site_settings for select using(true);
drop policy if exists pub_ins on public.testimonies; create policy pub_ins on public.testimonies for insert with check(status='pending');
drop policy if exists pub_ins on public.prayer_requests; create policy pub_ins on public.prayer_requests for insert with check(prayed_count=0 and status='open');
drop policy if exists pub_ins on public.contact_messages; create policy pub_ins on public.contact_messages for insert with check(status='new');
drop policy if exists pub_ins on public.newsletter_subscribers; create policy pub_ins on public.newsletter_subscribers for insert with check(true);
drop policy if exists pub_ins on public.event_registrations; create policy pub_ins on public.event_registrations for insert with check(checked_in=false);
drop policy if exists pub_ins on public.ministry_signups; create policy pub_ins on public.ministry_signups for insert with check(true);
drop policy if exists pub_read on public.ministry_signups; create policy pub_read on public.ministry_signups for select using(status='approved');
drop policy if exists pub_ins on public.membership_registrations; create policy pub_ins on public.membership_registrations for insert with check(status='pending');
drop policy if exists pub_ins on public.donations; create policy pub_ins on public.donations for insert with check(status='pending');
end $$;
create or replace function public.pray_for(pid bigint) returns void language sql security definer set search_path=public as $$ update public.prayer_requests set prayed_count=prayed_count+1 where id=pid $$;
grant execute on function public.pray_for(bigint) to anon, authenticated;

-- FIRST ADMIN: sign up once (or add a user in Authentication → Users), then run:
--   update public.profiles set role='admin' where email='YOUR-EMAIL';
