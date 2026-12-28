-- THE ARCHIVE: database, security rules and helper functions for Supabase.
-- Run this whole file once in the SQL editor, then seed.sql if you want the sample edition.
-- Everything lives in its own schema, "archive", so it can share a Supabase project with another app
-- (Savour, for example) without touching that app's tables. Afterwards add "archive" to the exposed schemas: see README.md.

create schema archive;
grant usage on schema archive to anon, authenticated, service_role;

-- ---------------------------------------------------------------- tables
create table archive.profiles (
  id text primary key,                       -- auth user id, or 'w-…' for a sample writer
  username text not null unique check (username ~ '^[a-z0-9][a-z0-9-]{0,69}$'),
  name text not null check (char_length(name) between 1 and 80),
  bio text not null default '' check (char_length(bio) <= 280),
  location text not null default '' check (char_length(location) <= 80),
  links jsonb not null default '{}',
  avatar text not null default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create table archive.publications (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
  name text not null check (char_length(name) between 1 and 80),
  owner_id text not null references archive.profiles on delete cascade,
  tagline text not null default '', description text not null default '',
  category text, cover text not null default '',
  tone text not null default 'ink' check (tone in ('burgundy','olive','ink')),
  format text not null default 'pocket' check (format in ('pocket','quarto','tall')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create table archive.articles (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
  author_id text not null references archive.profiles on delete cascade,
  publication_id text references archive.publications on delete set null,
  category text, title text not null default '' check (char_length(title) <= 160),
  subtitle text, excerpt text, cover text, cover_alt text, cover_caption text, cover_pos text, cover_fit text,
  body text not null default '' check (char_length(body) <= 400000),
  status text not null default 'draft' check (status in ('draft','scheduled','published')),
  published_at timestamptz,
  editors_pick boolean not null default false, pick_note text, featured boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (status = 'draft' or published_at is not null)
);
create index on archive.articles (published_at desc);
create index on archive.articles (author_id);
create table archive.comments (
  id text primary key default gen_random_uuid()::text,
  article_id text not null references archive.articles on delete cascade,
  author_id text references archive.profiles on delete cascade,
  author_name text,                          -- only used by sample comments
  parent_id text references archive.comments on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  likes int not null default 0,              -- starting figure for sample comments
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create index on archive.comments (article_id);
create table archive.likes (article_id text references archive.articles on delete cascade, user_id text references archive.profiles on delete cascade, created_at timestamptz not null default now(), primary key (article_id, user_id));
create table archive.bookmarks (article_id text references archive.articles on delete cascade, user_id text references archive.profiles on delete cascade, created_at timestamptz not null default now(), primary key (article_id, user_id));
create table archive.follows (writer_id text references archive.profiles on delete cascade, user_id text references archive.profiles on delete cascade, created_at timestamptz not null default now(), primary key (writer_id, user_id));
create table archive.comment_likes (comment_id text references archive.comments on delete cascade, user_id text references archive.profiles on delete cascade, primary key (comment_id, user_id));
create table archive.reactions (article_id text references archive.articles on delete cascade, user_id text references archive.profiles on delete cascade, kind text not null check (kind in ('thinking','learned','moved','disagree')), primary key (article_id, user_id));
create table archive.subscriptions (
  id text primary key default gen_random_uuid()::text,   -- also works as the private unsubscribe key
  email text not null check (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' and char_length(email) <= 254),
  publication_id text references archive.publications on delete cascade,   -- null = everything
  user_id text references archive.profiles on delete set null,
  created_at timestamptz not null default now()
);
create unique index on archive.subscriptions (email, coalesce(publication_id, ''));
create table archive.article_views (article_id text references archive.articles on delete cascade, day date not null default current_date, n int not null default 0, primary key (article_id, day));
create table archive.contact_messages (id bigint generated always as identity primary key, name text not null check (char_length(name) <= 120), email text not null check (char_length(email) <= 254), body text not null check (char_length(body) between 1 and 5000), created_at timestamptz not null default now());

-- ---------------------------------------------------------------- new accounts get a profile
-- Accounts belong to the whole Supabase project, so people who joined through another app count too.
create function archive.make_profile(p_id uuid, p_meta jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare base text; candidate text; n int := 1; display text;
begin
  if exists (select 1 from archive.profiles where id = p_id::text) then return; end if;
  display := left(coalesce(nullif(trim(p_meta->>'name'), ''), nullif(trim(p_meta->>'full_name'), ''), nullif(trim(p_meta->>'username'), ''), 'Reader'), 80);
  base := trim(both '-' from left(regexp_replace(lower(coalesce(nullif(p_meta->>'username', ''), display)), '[^a-z0-9]+', '-', 'g'), 50));
  if base = '' then base := 'reader'; end if;
  candidate := base;
  while exists (select 1 from archive.profiles where username = candidate) loop n := n + 1; candidate := base || '-' || n; end loop;
  insert into archive.profiles (id, username, name) values (p_id::text, candidate, display) on conflict (id) do nothing;
end $$;
create function archive.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin perform archive.make_profile(new.id, new.raw_user_meta_data);
  exception when others then raise warning 'archive profile not created: %', sqlerrm; -- never block a sign-up in the other app
  end;
  return new;
end $$;
create trigger archive_on_auth_user_created after insert on auth.users for each row execute function archive.handle_new_user();
-- The site calls this when someone signs in without a profile here.
create function archive.ensure_profile() returns void language sql security definer set search_path = '' as $$
  select archive.make_profile(u.id, u.raw_user_meta_data) from auth.users u where u.id = auth.uid()
$$;

create function archive.touch_article() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;
create trigger touch before update on archive.articles for each row execute function archive.touch_article();

-- ---------------------------------------------------------------- row level security
create function archive.uid() returns text language sql stable set search_path = '' as $$ select auth.uid()::text $$;

alter table archive.profiles enable row level security;
alter table archive.publications enable row level security;
alter table archive.articles enable row level security;
alter table archive.comments enable row level security;
alter table archive.likes enable row level security;
alter table archive.bookmarks enable row level security;
alter table archive.follows enable row level security;
alter table archive.comment_likes enable row level security;
alter table archive.reactions enable row level security;
alter table archive.subscriptions enable row level security;
alter table archive.article_views enable row level security;
alter table archive.contact_messages enable row level security;

create policy "anyone reads profiles" on archive.profiles for select using (true);
create policy "you edit your profile" on archive.profiles for update using (id = archive.uid()) with check (id = archive.uid());

create policy "anyone reads publications" on archive.publications for select using (true);
create policy "you create your publications" on archive.publications for insert with check (owner_id = archive.uid());
create policy "you edit your publications" on archive.publications for update using (owner_id = archive.uid()) with check (owner_id = archive.uid());

-- A scheduled story becomes visible by itself when its time comes: no background job is needed.
create policy "published stories are public, drafts are yours" on archive.articles for select
  using ((status in ('published','scheduled') and published_at <= now()) or author_id = archive.uid());
create policy "you write as yourself" on archive.articles for insert
  with check (author_id = archive.uid() and (publication_id is null or exists (select 1 from archive.publications p where p.id = publication_id and p.owner_id = archive.uid())));
create policy "you edit your stories" on archive.articles for update using (author_id = archive.uid())
  with check (author_id = archive.uid() and (publication_id is null or exists (select 1 from archive.publications p where p.id = publication_id and p.owner_id = archive.uid())));
create policy "you delete your stories" on archive.articles for delete using (author_id = archive.uid());

-- The inner select obeys the policy on articles, so comments on a hidden draft stay hidden too.
create policy "comments follow their story" on archive.comments for select using (exists (select 1 from archive.articles a where a.id = article_id));
create policy "you comment as yourself" on archive.comments for insert with check (author_id = archive.uid() and exists (select 1 from archive.articles a where a.id = article_id));
create policy "you delete your comments" on archive.comments for delete using (author_id = archive.uid());

create policy "your likes" on archive.likes for all using (user_id = archive.uid()) with check (user_id = archive.uid());
create policy "your bookmarks" on archive.bookmarks for all using (user_id = archive.uid()) with check (user_id = archive.uid());
create policy "your follows" on archive.follows for all using (user_id = archive.uid()) with check (user_id = archive.uid());
create policy "your comment likes" on archive.comment_likes for all using (user_id = archive.uid()) with check (user_id = archive.uid());
create policy "your reactions" on archive.reactions for all using (user_id = archive.uid()) with check (user_id = archive.uid());
create policy "your subscriptions" on archive.subscriptions for select using (user_id = archive.uid());
create policy "anyone may write to the editors" on archive.contact_messages for insert with check (true);
-- article_views and contact_messages have no read policy: only the functions below and the dashboard see them.

-- ---------------------------------------------------------------- column rights
-- Writers can never mark their own story as featured, an editor's pick or a sample.
revoke all on all tables in schema archive from anon, authenticated;
grant select on archive.profiles, archive.publications, archive.articles, archive.comments to anon, authenticated;
grant update (username, name, bio, location, links, avatar) on archive.profiles to authenticated;
grant insert (id, slug, name, owner_id, tagline, description, category, cover, tone, format), update (slug, name, tagline, description, category, cover, tone, format) on archive.publications to authenticated;
grant insert (id, slug, author_id, publication_id, category, title, subtitle, excerpt, cover, cover_alt, cover_caption, cover_pos, cover_fit, body, status, published_at),
  update (slug, publication_id, category, title, subtitle, excerpt, cover, cover_alt, cover_caption, cover_pos, cover_fit, body, status, published_at), delete on archive.articles to authenticated;
grant insert (article_id, author_id, parent_id, body), delete on archive.comments to authenticated;
grant select, insert (article_id, user_id), delete on archive.likes, archive.bookmarks to authenticated;
grant select, insert (writer_id, user_id), delete on archive.follows to authenticated;
grant select, insert (comment_id, user_id), delete on archive.comment_likes to authenticated;
grant select, insert (article_id, user_id, kind), delete on archive.reactions to authenticated;
grant select on archive.subscriptions to authenticated;
grant insert (name, email, body) on archive.contact_messages to anon, authenticated;

-- ---------------------------------------------------------------- functions the site calls
-- Totals only: nobody can see who liked, saved or subscribed.
create function archive.public_counts() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'likes', (select coalesce(json_object_agg(article_id, n), '{}') from (select article_id, count(*) n from archive.likes group by 1) t),
    'follows', (select coalesce(json_object_agg(writer_id, n), '{}') from (select writer_id, count(*) n from archive.follows group by 1) t),
    'comment_likes', (select coalesce(json_object_agg(comment_id, n), '{}') from (select comment_id, count(*) n from archive.comment_likes group by 1) t),
    'subscribers', (select coalesce(json_object_agg(publication_id, n), '{}') from (select publication_id, count(*) n from archive.subscriptions where publication_id is not null group by 1) t),
    'reactions', (select coalesce(json_object_agg(article_id, k), '{}') from (select article_id, json_object_agg(kind, n) k from (select article_id, kind, count(*) n from archive.reactions group by 1, 2) r group by 1) t),
    'week_views', (select coalesce(json_object_agg(article_id, n), '{}') from (select article_id, sum(n) n from archive.article_views where day > current_date - 7 group by 1) t))
$$;
-- Returns the private key of a new subscription, or null when the address is already on that list.
create function archive.subscribe(p_email text, p_publication text default null) returns text language plpgsql security definer set search_path = '' as $$
declare new_id text;
begin
  insert into archive.subscriptions (email, publication_id, user_id) values (lower(trim(p_email)), p_publication, archive.uid()) on conflict do nothing returning id into new_id;
  return new_id;
end $$;
create function archive.unsubscribe(p_id text) returns void language sql security definer set search_path = '' as $$ delete from archive.subscriptions where id = p_id $$;
create function archive.record_view(p_article text) returns void language sql security definer set search_path = '' as $$
  insert into archive.article_views (article_id, n) select a.id, 1 from archive.articles a where a.id = p_article and a.status <> 'draft' and a.published_at <= now()
  on conflict (article_id, day) do update set n = archive.article_views.n + 1
$$;
create function archive.writer_stats() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'views', (select coalesce(json_agg(json_build_object('article_id', v.article_id, 'day', v.day, 'n', v.n)), '[]') from archive.article_views v join archive.articles a on a.id = v.article_id where a.author_id = archive.uid()),
    'subscribers', (select coalesce(json_agg(s.created_at::date), '[]') from archive.subscriptions s join archive.publications p on p.id = s.publication_id where p.owner_id = archive.uid()))
$$;
revoke execute on function archive.handle_new_user(), archive.make_profile(uuid, jsonb), archive.ensure_profile() from public, anon, authenticated;
grant execute on function archive.ensure_profile() to authenticated;
grant all on all tables in schema archive to service_role;
revoke execute on function archive.writer_stats() from public, anon;
grant execute on function archive.writer_stats() to authenticated;
grant execute on function archive.public_counts(), archive.subscribe(text, text), archive.unsubscribe(text), archive.record_view(text) to anon, authenticated;

-- ---------------------------------------------------------------- uploaded pictures
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('archive-images', 'archive-images', true, 5242880, array['image/webp','image/jpeg','image/png']) on conflict (id) do nothing;
create policy "archive: you upload to your own folder" on storage.objects for insert to authenticated with check (bucket_id = 'archive-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "archive: you delete your own pictures" on storage.objects for delete to authenticated using (bucket_id = 'archive-images' and (storage.foldername(name))[1] = auth.uid()::text);
