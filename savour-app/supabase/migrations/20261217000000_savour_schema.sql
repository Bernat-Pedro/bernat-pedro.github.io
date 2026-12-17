-- =============================================================================
-- Savour — database schema
-- Run in the Supabase SQL editor (or `supabase db push`).
-- Safe to run on a fresh project. Creates tables, triggers, RLS, storage.
-- =============================================================================

create extension if not exists unaccent with schema extensions;

-- -----------------------------------------------------------------------------
-- Types
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.recipe_difficulty as enum ('easy', 'medium', 'hard');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.recipe_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.slugify(value text)
returns text
language sql
stable
set search_path = public, extensions
as $$
  select trim(both '-' from regexp_replace(lower(extensions.unaccent(coalesce(value, ''))), '[^a-z0-9]+', '-', 'g'));
$$;

-- -----------------------------------------------------------------------------
-- Profiles
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      text not null unique
                  check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name  text not null check (char_length(display_name) between 1 and 60),
  bio           text check (char_length(bio) <= 280),
  avatar_url    text,
  location      text check (char_length(location) <= 60),
  website       text check (char_length(website) <= 200),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile automatically whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  candidate     text;
  suffix        int := 0;
begin
  base_username := lower(regexp_replace(
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'cook'),
    '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base_username) < 3 then
    base_username := base_username || 'cook';
  end if;
  base_username := left(base_username, 20);
  candidate := base_username;

  while exists (select 1 from public.profiles where username = candidate) loop
    suffix := suffix + 1;
    candidate := base_username || suffix::text;
  end loop;

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    candidate,
    left(coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), candidate), 60),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Categories
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id          smallint generated always as identity primary key,
  slug        text not null unique,
  name        text not null,
  description text,
  sort_order  smallint not null default 0
);

insert into public.categories (slug, name, description, sort_order) values
  ('breakfast',  'Breakfast',       'Slow weekends and quick weekday mornings.', 1),
  ('mains',      'Mains',           'The dishes that bring everyone to the table.', 2),
  ('pasta',      'Pasta & Noodles', 'Twirled, tossed and baked.', 3),
  ('soups',      'Soups & Stews',   'Comfort in a bowl.', 4),
  ('salads',     'Salads',          'Bright, crisp and anything but boring.', 5),
  ('seafood',    'Seafood',         'From the sea to the pan.', 6),
  ('vegetarian', 'Vegetarian',      'Vegetables in the starring role.', 7),
  ('baking',     'Baking',          'Breads, loaves and everything from the oven.', 8),
  ('desserts',   'Desserts',        'Something sweet to finish.', 9),
  ('snacks',     'Snacks & Sides',  'Small plates, dips and the bits in between.', 10),
  ('drinks',     'Drinks',          'Smoothies, cordials and things to sip.', 11)
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- Recipes
-- -----------------------------------------------------------------------------
create table if not exists public.recipes (
  id               uuid primary key default gen_random_uuid(),
  author_id        uuid not null references public.profiles (id) on delete cascade,
  slug             text not null unique,
  title            text not null check (char_length(title) between 3 and 120),
  description      text check (char_length(description) <= 600),
  cover_image_url  text,
  category_id      smallint references public.categories (id) on delete set null,
  cuisine          text check (char_length(cuisine) <= 40),
  difficulty       public.recipe_difficulty not null default 'easy',
  prep_minutes     int not null default 0 check (prep_minutes between 0 and 2880),
  cook_minutes     int not null default 0 check (cook_minutes between 0 and 2880),
  total_minutes    int generated always as (prep_minutes + cook_minutes) stored,
  servings         int not null default 4 check (servings between 1 and 100),
  dietary_tags     text[] not null default '{}'
                     check (dietary_tags <@ array['vegetarian','vegan','gluten-free','dairy-free','nut-free','high-protein']::text[]),
  tips             text check (char_length(tips) <= 2000),
  status           public.recipe_status not null default 'draft',
  published_at     timestamptz,
  like_count       int not null default 0,
  save_count       int not null default 0,
  review_count     int not null default 0,
  rating_avg       numeric(3,2) not null default 0,
  search_vector    tsvector,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists recipes_author_idx       on public.recipes (author_id);
create index if not exists recipes_category_idx     on public.recipes (category_id);
create index if not exists recipes_published_idx    on public.recipes (published_at desc) where status = 'published';
create index if not exists recipes_search_idx       on public.recipes using gin (search_vector);
create index if not exists recipes_dietary_idx      on public.recipes using gin (dietary_tags);

drop trigger if exists recipes_updated_at on public.recipes;
create trigger recipes_updated_at
  before update on public.recipes
  for each row execute function public.set_updated_at();

-- Stamp published_at the first time a recipe goes live.
create or replace function public.recipes_publish_stamp()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists recipes_publish_stamp on public.recipes;
create trigger recipes_publish_stamp
  before insert or update of status on public.recipes
  for each row execute function public.recipes_publish_stamp();

create table if not exists public.recipe_ingredients (
  id           uuid primary key default gen_random_uuid(),
  recipe_id    uuid not null references public.recipes (id) on delete cascade,
  position     int not null,
  group_label  text check (char_length(group_label) <= 60),
  quantity     numeric(10,3) check (quantity is null or quantity > 0),
  unit         text check (char_length(unit) <= 24),
  name         text not null check (char_length(name) between 1 and 120),
  note         text check (char_length(note) <= 120)
);
create index if not exists recipe_ingredients_recipe_idx on public.recipe_ingredients (recipe_id, position);

create table if not exists public.recipe_steps (
  id             uuid primary key default gen_random_uuid(),
  recipe_id      uuid not null references public.recipes (id) on delete cascade,
  position       int not null,
  instruction    text not null check (char_length(instruction) between 1 and 2000),
  timer_minutes  int check (timer_minutes is null or timer_minutes between 1 and 1440)
);
create index if not exists recipe_steps_recipe_idx on public.recipe_steps (recipe_id, position);

-- Search vector: title, description, cuisine, category and ingredient names.
create or replace function public.refresh_recipe_search(p_recipe_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.recipes r
  set search_vector =
        setweight(to_tsvector('english', coalesce(r.title, '')), 'A')
     || setweight(to_tsvector('english',
          coalesce(r.cuisine, '') || ' ' ||
          coalesce((select c.name from public.categories c where c.id = r.category_id), '')), 'B')
     || setweight(to_tsvector('english', coalesce((
          select string_agg(i.name, ' ') from public.recipe_ingredients i where i.recipe_id = r.id
        ), '')), 'B')
     || setweight(to_tsvector('english', coalesce(r.description, '')), 'C')
  where r.id = p_recipe_id;
$$;

-- -----------------------------------------------------------------------------
-- Community: saves, likes, reviews, follows
-- -----------------------------------------------------------------------------
create table if not exists public.saved_recipes (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  recipe_id  uuid not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);
create index if not exists saved_recipes_recipe_idx on public.saved_recipes (recipe_id);

create table if not exists public.recipe_likes (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  recipe_id  uuid not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);
create index if not exists recipe_likes_recipe_idx on public.recipe_likes (recipe_id);

create table if not exists public.recipe_reviews (
  id         uuid primary key default gen_random_uuid(),
  recipe_id  uuid not null references public.recipes (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  rating     smallint not null check (rating between 1 and 5),
  body       text check (char_length(body) <= 1500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (recipe_id, user_id)
);
create index if not exists recipe_reviews_recipe_idx on public.recipe_reviews (recipe_id, created_at desc);

drop trigger if exists recipe_reviews_updated_at on public.recipe_reviews;
create trigger recipe_reviews_updated_at
  before update on public.recipe_reviews
  for each row execute function public.set_updated_at();

create table if not exists public.follows (
  follower_id  uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);
create index if not exists follows_following_idx on public.follows (following_id);

-- Denormalised counters, kept in sync by triggers (security definer so they can
-- update recipes the acting user doesn't own).
create or replace function public.sync_recipe_counters()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  rid uuid := coalesce(new.recipe_id, old.recipe_id);
begin
  if tg_table_name = 'recipe_likes' then
    update public.recipes set like_count = (select count(*) from public.recipe_likes where recipe_id = rid) where id = rid;
  elsif tg_table_name = 'saved_recipes' then
    update public.recipes set save_count = (select count(*) from public.saved_recipes where recipe_id = rid) where id = rid;
  elsif tg_table_name = 'recipe_reviews' then
    update public.recipes
    set review_count = s.cnt, rating_avg = s.avg
    from (
      select count(*)::int as cnt, coalesce(round(avg(rating)::numeric, 2), 0) as avg
      from public.recipe_reviews where recipe_id = rid
    ) s
    where id = rid;
  end if;
  return null;
end;
$$;

drop trigger if exists recipe_likes_counter on public.recipe_likes;
create trigger recipe_likes_counter after insert or delete on public.recipe_likes
  for each row execute function public.sync_recipe_counters();

drop trigger if exists saved_recipes_counter on public.saved_recipes;
create trigger saved_recipes_counter after insert or delete on public.saved_recipes
  for each row execute function public.sync_recipe_counters();

drop trigger if exists recipe_reviews_counter on public.recipe_reviews;
create trigger recipe_reviews_counter after insert or update or delete on public.recipe_reviews
  for each row execute function public.sync_recipe_counters();

-- -----------------------------------------------------------------------------
-- Column privileges: clients can never write counters, slugs or search data.
-- -----------------------------------------------------------------------------
revoke insert, update on public.recipes from anon, authenticated;
grant insert (id, author_id, slug, title, description, cover_image_url, category_id, cuisine, difficulty,
              prep_minutes, cook_minutes, servings, dietary_tags, tips, status)
  on public.recipes to authenticated;
grant update (title, description, cover_image_url, category_id, cuisine, difficulty,
              prep_minutes, cook_minutes, servings, dietary_tags, tips, status)
  on public.recipes to authenticated;

revoke update on public.profiles from anon, authenticated;
grant update (username, display_name, bio, avatar_url, location, website) on public.profiles to authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.categories         enable row level security;
alter table public.recipes            enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps       enable row level security;
alter table public.saved_recipes      enable row level security;
alter table public.recipe_likes       enable row level security;
alter table public.recipe_reviews     enable row level security;
alter table public.follows            enable row level security;

-- profiles
drop policy if exists "Profiles are public" on public.profiles;
create policy "Profiles are public" on public.profiles
  for select using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- categories
drop policy if exists "Categories are public" on public.categories;
create policy "Categories are public" on public.categories
  for select using (true);

-- recipes
drop policy if exists "Published recipes are public; drafts visible to author" on public.recipes;
create policy "Published recipes are public; drafts visible to author" on public.recipes
  for select using (status = 'published' or author_id = (select auth.uid()));
drop policy if exists "Authors create recipes" on public.recipes;
create policy "Authors create recipes" on public.recipes
  for insert to authenticated with check (author_id = (select auth.uid()));
drop policy if exists "Authors update recipes" on public.recipes;
create policy "Authors update recipes" on public.recipes
  for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
drop policy if exists "Authors delete recipes" on public.recipes;
create policy "Authors delete recipes" on public.recipes
  for delete to authenticated using (author_id = (select auth.uid()));

-- ingredients & steps follow their recipe
drop policy if exists "Ingredients visible with recipe" on public.recipe_ingredients;
create policy "Ingredients visible with recipe" on public.recipe_ingredients
  for select using (exists (select 1 from public.recipes r where r.id = recipe_id));
drop policy if exists "Authors manage ingredients" on public.recipe_ingredients;
create policy "Authors manage ingredients" on public.recipe_ingredients
  for all to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.author_id = (select auth.uid())))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.author_id = (select auth.uid())));

drop policy if exists "Steps visible with recipe" on public.recipe_steps;
create policy "Steps visible with recipe" on public.recipe_steps
  for select using (exists (select 1 from public.recipes r where r.id = recipe_id));
drop policy if exists "Authors manage steps" on public.recipe_steps;
create policy "Authors manage steps" on public.recipe_steps
  for all to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.author_id = (select auth.uid())))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.author_id = (select auth.uid())));

-- saves (private to each user)
drop policy if exists "Users see own saves" on public.saved_recipes;
create policy "Users see own saves" on public.saved_recipes
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users save visible recipes" on public.saved_recipes;
create policy "Users save visible recipes" on public.saved_recipes
  for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.recipes r where r.id = recipe_id));
drop policy if exists "Users remove own saves" on public.saved_recipes;
create policy "Users remove own saves" on public.saved_recipes
  for delete to authenticated using (user_id = (select auth.uid()));

-- likes
drop policy if exists "Users see own likes" on public.recipe_likes;
create policy "Users see own likes" on public.recipe_likes
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users like published recipes" on public.recipe_likes;
create policy "Users like published recipes" on public.recipe_likes
  for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.recipes r where r.id = recipe_id and r.status = 'published'));
drop policy if exists "Users unlike" on public.recipe_likes;
create policy "Users unlike" on public.recipe_likes
  for delete to authenticated using (user_id = (select auth.uid()));

-- reviews
drop policy if exists "Reviews visible with recipe" on public.recipe_reviews;
create policy "Reviews visible with recipe" on public.recipe_reviews
  for select using (exists (select 1 from public.recipes r where r.id = recipe_id));
drop policy if exists "Users review others' published recipes" on public.recipe_reviews;
create policy "Users review others' published recipes" on public.recipe_reviews
  for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.recipes r
                          where r.id = recipe_id and r.status = 'published' and r.author_id <> (select auth.uid())));
drop policy if exists "Users edit own reviews" on public.recipe_reviews;
create policy "Users edit own reviews" on public.recipe_reviews
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Users delete own reviews" on public.recipe_reviews;
create policy "Users delete own reviews" on public.recipe_reviews
  for delete to authenticated using (user_id = (select auth.uid()));

-- follows
drop policy if exists "Follows are public" on public.follows;
create policy "Follows are public" on public.follows
  for select using (true);
drop policy if exists "Users follow as themselves" on public.follows;
create policy "Users follow as themselves" on public.follows
  for insert to authenticated with check (follower_id = (select auth.uid()));
drop policy if exists "Users unfollow" on public.follows;
create policy "Users unfollow" on public.follows
  for delete to authenticated using (follower_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- RPC: save a recipe with its ingredients and steps in one transaction.
-- Runs as the caller, so every write is still checked by RLS.
-- -----------------------------------------------------------------------------
create or replace function public.save_recipe(payload jsonb)
returns public.recipes
language plpgsql
security invoker
set search_path = public
as $$
declare
  uid        uuid := auth.uid();
  rid        uuid := nullif(payload ->> 'id', '')::uuid;
  new_status public.recipe_status := coalesce(payload ->> 'status', 'draft')::public.recipe_status;
  result     public.recipes;
  ing_count  int := coalesce(jsonb_array_length(payload -> 'ingredients'), 0);
  step_count int := coalesce(jsonb_array_length(payload -> 'steps'), 0);
begin
  if uid is null then
    raise exception 'You need to be signed in to save a recipe.' using errcode = '28000';
  end if;

  if new_status = 'published' and (ing_count = 0 or step_count = 0) then
    raise exception 'A published recipe needs at least one ingredient and one step.' using errcode = '22023';
  end if;

  if rid is null then
    rid := gen_random_uuid();
    insert into public.recipes (
      id, author_id, slug, title, description, cover_image_url, category_id, cuisine, difficulty,
      prep_minutes, cook_minutes, servings, dietary_tags, tips, status
    ) values (
      rid, uid,
      left(coalesce(nullif(public.slugify(payload ->> 'title'), ''), 'recipe'), 80) || '-' || left(replace(rid::text, '-', ''), 6),
      trim(payload ->> 'title'),
      nullif(trim(payload ->> 'description'), ''),
      nullif(payload ->> 'cover_image_url', ''),
      nullif(payload ->> 'category_id', '')::smallint,
      nullif(trim(payload ->> 'cuisine'), ''),
      coalesce(payload ->> 'difficulty', 'easy')::public.recipe_difficulty,
      coalesce((payload ->> 'prep_minutes')::int, 0),
      coalesce((payload ->> 'cook_minutes')::int, 0),
      coalesce((payload ->> 'servings')::int, 4),
      coalesce(array(select jsonb_array_elements_text(payload -> 'dietary_tags')), '{}'),
      nullif(trim(payload ->> 'tips'), ''),
      new_status
    );
  else
    update public.recipes set
      title           = trim(payload ->> 'title'),
      description     = nullif(trim(payload ->> 'description'), ''),
      cover_image_url = nullif(payload ->> 'cover_image_url', ''),
      category_id     = nullif(payload ->> 'category_id', '')::smallint,
      cuisine         = nullif(trim(payload ->> 'cuisine'), ''),
      difficulty      = coalesce(payload ->> 'difficulty', 'easy')::public.recipe_difficulty,
      prep_minutes    = coalesce((payload ->> 'prep_minutes')::int, 0),
      cook_minutes    = coalesce((payload ->> 'cook_minutes')::int, 0),
      servings        = coalesce((payload ->> 'servings')::int, 4),
      dietary_tags    = coalesce(array(select jsonb_array_elements_text(payload -> 'dietary_tags')), '{}'),
      tips            = nullif(trim(payload ->> 'tips'), ''),
      status          = new_status
    where id = rid and author_id = uid;

    if not found then
      raise exception 'Recipe not found, or you are not its author.' using errcode = '42501';
    end if;

    delete from public.recipe_ingredients where recipe_id = rid;
    delete from public.recipe_steps where recipe_id = rid;
  end if;

  insert into public.recipe_ingredients (recipe_id, position, group_label, quantity, unit, name, note)
  select rid, (e.ord - 1)::int,
         nullif(trim(e.value ->> 'group_label'), ''),
         nullif(e.value ->> 'quantity', '')::numeric,
         nullif(trim(e.value ->> 'unit'), ''),
         trim(e.value ->> 'name'),
         nullif(trim(e.value ->> 'note'), '')
  from jsonb_array_elements(coalesce(payload -> 'ingredients', '[]'::jsonb)) with ordinality as e(value, ord);

  insert into public.recipe_steps (recipe_id, position, instruction, timer_minutes)
  select rid, (e.ord - 1)::int,
         trim(e.value ->> 'instruction'),
         nullif(e.value ->> 'timer_minutes', '')::int
  from jsonb_array_elements(coalesce(payload -> 'steps', '[]'::jsonb)) with ordinality as e(value, ord);

  perform public.refresh_recipe_search(rid);

  select * into result from public.recipes where id = rid;
  return result;
end;
$$;
grant execute on function public.save_recipe(jsonb) to authenticated;

-- save_recipe runs as the caller, so the caller needs to be able to refresh the
-- search vector. The function is deterministic, so this is harmless.
revoke execute on function public.refresh_recipe_search(uuid) from public, anon;
grant execute on function public.refresh_recipe_search(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- RPC: search & browse published recipes.
-- Returns recipe rows, so PostgREST can embed author/category on the result.
-- -----------------------------------------------------------------------------
create or replace function public.search_recipes(
  q              text    default null,
  category_slug  text    default null,
  difficulty     text    default null,
  max_minutes    int     default null,
  dietary        text[]  default null,
  sort           text    default 'newest'
)
returns setof public.recipes
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  tsq tsquery;
begin
  if q is not null and btrim(q) <> '' then
    select to_tsquery('english', string_agg(w || ':*', ' & '))
    into tsq
    from regexp_split_to_table(lower(regexp_replace(q, '[^[:alnum:][:space:]]', ' ', 'g')), '\s+') as w
    where w <> '';
  end if;

  return query
  select r.*
  from public.recipes r
  left join public.categories c on c.id = r.category_id
  where r.status = 'published'
    and (tsq is null or r.search_vector @@ tsq)
    and (category_slug is null or c.slug = category_slug)
    and (search_recipes.difficulty is null or r.difficulty::text = search_recipes.difficulty)
    and (max_minutes is null or r.total_minutes <= max_minutes)
    and (dietary is null or cardinality(dietary) = 0 or r.dietary_tags @> dietary)
  order by
    case when sort = 'relevance' and tsq is not null then ts_rank(r.search_vector, tsq) end desc nulls last,
    case when sort = 'popular'   then r.like_count + r.save_count * 2 + r.review_count * 3 end desc nulls last,
    case when sort = 'top_rated' then r.rating_avg end desc nulls last,
    case when sort = 'top_rated' then r.review_count end desc nulls last,
    case when sort = 'quickest'  then r.total_minutes end asc nulls last,
    r.published_at desc nulls last,
    r.id;
end;
$$;
grant execute on function public.search_recipes(text, text, text, int, text[], text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Storage: public image buckets, each user writes only inside their own folder.
-- Paths look like  <user-id>/<file-name>.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('recipe-images', 'recipe-images', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('avatars',       'avatars',       true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Savour images are public" on storage.objects;
create policy "Savour images are public" on storage.objects
  for select using (bucket_id in ('recipe-images', 'avatars'));

drop policy if exists "Users upload to own folder" on storage.objects;
create policy "Users upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('recipe-images', 'avatars')
              and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users update own files" on storage.objects;
create policy "Users update own files" on storage.objects
  for update to authenticated
  using (bucket_id in ('recipe-images', 'avatars')
         and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users delete own files" on storage.objects;
create policy "Users delete own files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('recipe-images', 'avatars')
         and (storage.foldername(name))[1] = (select auth.uid())::text);

-- -----------------------------------------------------------------------------
-- Savour: explicit Data API permissions.
-- Row Level Security still decides which rows each person can see or change.
grant usage on schema public to anon, authenticated;

grant select on public.profiles, public.categories, public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.recipe_reviews, public.follows
  to anon, authenticated;
grant select on public.saved_recipes, public.recipe_likes to authenticated;

grant insert, delete on public.recipe_ingredients, public.recipe_steps to authenticated;
grant delete on public.recipes to authenticated;
grant insert, delete on public.saved_recipes, public.recipe_likes, public.follows to authenticated;
grant insert, update, delete on public.recipe_reviews to authenticated;

grant insert (id, author_id, slug, title, description, cover_image_url, category_id, cuisine, difficulty,
              prep_minutes, cook_minutes, servings, dietary_tags, tips, status)
  on public.recipes to authenticated;
grant update (title, description, cover_image_url, category_id, cuisine, difficulty,
              prep_minutes, cook_minutes, servings, dietary_tags, tips, status)
  on public.recipes to authenticated;
grant update (username, display_name, bio, avatar_url, location, website) on public.profiles to authenticated;

grant execute on function public.search_recipes(text, text, text, int, text[], text) to anon, authenticated;
grant execute on function public.save_recipe(jsonb) to authenticated;
grant execute on function public.refresh_recipe_search(uuid) to authenticated;
grant execute on function public.slugify(text) to anon, authenticated;

-- Make the API notice the changes straight away.
notify pgrst, 'reload schema';
