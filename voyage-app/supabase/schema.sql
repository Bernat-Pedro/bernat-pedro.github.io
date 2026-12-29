-- VOYAGE database. Run once in the Supabase SQL editor. Safe to run again.
-- Everything lives in its own schema, "voyage", so it can share a project with Savour and The Archive.
-- Afterwards: Project Settings > Data API > Exposed schemas > add "voyage" (keep the ones already there).

create schema if not exists voyage;

create table if not exists voyage.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60),
  home_city text not null default '' check (char_length(home_city) <= 60),
  bio text not null default '' check (char_length(bio) <= 300),
  avatar_url text not null default '' check (char_length(avatar_url) <= 500),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  updated_at timestamptz not null default now()
);
create table if not exists voyage.trips (
  id text not null check (char_length(id) <= 64),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  data jsonb not null check (pg_column_size(data) < 300000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create table if not exists voyage.collections (
  id text not null check (char_length(id) <= 64),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  items jsonb not null default '[]' check (jsonb_typeof(items) = 'array' and pg_column_size(items) < 50000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
-- The wishlist: saved destinations, stays and experiences, stored as "dest:kyoto", "stay:raffles", "exp:petra".
create table if not exists voyage.saves (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item text not null check (item ~ '^(dest|stay|exp):[a-z0-9-]{1,60}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, item)
);
create table if not exists voyage.subscribers (
  email text primary key check (char_length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$'),
  created_at timestamptz not null default now()
);
create table if not exists voyage.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) <= 254),
  topic text not null check (char_length(topic) <= 80),
  message text not null check (char_length(message) between 10 and 4000),
  created_at timestamptz not null default now()
);

alter table voyage.profiles enable row level security;
alter table voyage.trips enable row level security;
alter table voyage.collections enable row level security;
alter table voyage.saves enable row level security;
alter table voyage.subscribers enable row level security;
alter table voyage.messages enable row level security;

-- People can read and change their own rows, and nobody else's.
drop policy if exists "own profile" on voyage.profiles;
create policy "own profile" on voyage.profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists "own trips" on voyage.trips;
create policy "own trips" on voyage.trips for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "own collections" on voyage.collections;
create policy "own collections" on voyage.collections for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "own saves" on voyage.saves;
create policy "own saves" on voyage.saves for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Visitors may add a subscription or a message but can never read the lists. You read them in the Supabase dashboard.
drop policy if exists "anyone can subscribe" on voyage.subscribers;
create policy "anyone can subscribe" on voyage.subscribers for insert to anon, authenticated with check (true);
drop policy if exists "anyone can write in" on voyage.messages;
create policy "anyone can write in" on voyage.messages for insert to anon, authenticated with check (true);

grant usage on schema voyage to anon, authenticated;
grant select, insert, update, delete on voyage.profiles, voyage.trips, voyage.collections, voyage.saves to authenticated;
grant insert (email) on voyage.subscribers to anon, authenticated;
grant insert (name, email, topic, message) on voyage.messages to anon, authenticated;

-- Profile photographs: public to view by address, writable only inside your own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voyage-avatars', 'voyage-avatars', true, 524288, array['image/jpeg'])
on conflict (id) do nothing;
drop policy if exists "voyage avatar upload" on storage.objects;
create policy "voyage avatar upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'voyage-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "voyage avatar delete" on storage.objects;
create policy "voyage avatar delete" on storage.objects for delete to authenticated
  using (bucket_id = 'voyage-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
