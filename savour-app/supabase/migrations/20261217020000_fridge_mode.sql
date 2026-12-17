-- =============================================================================
-- Savour — Fridge mode
-- Run in the Supabase SQL editor AFTER the main schema. Safe to run more than once.
--   • match_recipes(): finds published recipes you can make from a list of ingredients
--   • fridge_scans: one row per photo scan, so the scan-fridge function can limit
--     how many scans each person makes per day (photo scans cost API credits)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Scan log (used only for the daily limit — the photo itself is never stored)
-- -----------------------------------------------------------------------------
create table if not exists public.fridge_scans (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  ingredient_count int not null default 0,
  created_at       timestamptz not null default now()
);
create index if not exists fridge_scans_user_idx on public.fridge_scans (user_id, created_at desc);

alter table public.fridge_scans enable row level security;

drop policy if exists "Users see own scans" on public.fridge_scans;
create policy "Users see own scans" on public.fridge_scans
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Users log own scans" on public.fridge_scans;
create policy "Users log own scans" on public.fridge_scans
  for insert to authenticated with check (user_id = (select auth.uid()));

grant select, insert on public.fridge_scans to authenticated;

-- -----------------------------------------------------------------------------
-- match_recipes
--   have           ingredients the cook has, e.g. {'egg','tomatoes','feta'}
--   assume_basics  treat salt, pepper, oil, sugar and water as always available
-- Returns the best matches first: ready-to-cook and near misses, then by the share you already have.
-- "To serve" / optional ingredients never count against a recipe.
-- -----------------------------------------------------------------------------
create or replace function public.match_recipes(have text[], assume_basics boolean default true)
returns table (recipe_id uuid, matched int, total int, missing text[])
language sql
stable
security invoker
set search_path = public
as $$
  with terms as (
    -- Clean each ingredient and reduce it to a simple stem: "Tomatoes" -> "tomato", "eggs" -> "egg".
    select distinct
      case
        when length(w) > 4 and w ~ '(ches|shes|oes)$' then regexp_replace(w, 'es$', '')
        when length(w) > 3 and w ~ '[^s]s$' then regexp_replace(w, 's$', '')
        else w
      end as stem
    from (
      select trim(regexp_replace(lower(t), '[^[:alnum:][:space:]]', ' ', 'g')) as w
      from unnest(coalesce(have, '{}')) as t
    ) cleaned
    where length(w) >= 2
  ),
  heads as (
    -- Also try the last word on its own: "cherry tomato" -> "tomato", "red onion" -> "onion".
    select stem from terms
    union
    select regexp_replace(stem, '^.*\s', '') from terms where stem ~ '\s' and length(regexp_replace(stem, '^.*\s', '')) >= 3
  ),
  ing as (
    select i.recipe_id, i.position, i.name, lower(i.name) as lname,
           -- Only notes that START this way mark a garnish ("plus extra to serve" is still needed).
           coalesce(i.note, '') ~* '^\s*(to serve|optional|to finish|to garnish)' as optional
    from public.recipe_ingredients i
    join public.recipes r on r.id = i.recipe_id and r.status = 'published'
  ),
  scored as (
    select ing.*,
           exists (select 1 from heads h where ing.lname ~ ('\m' || h.stem)) as have_it,
           assume_basics and ing.lname ~ (
             '^(fine |flaky |sea |coarse )?(sea )?salt( and (freshly ground )?black pepper)?$'
             || '|^(freshly ground )?black pepper$|^pepper$'
             || '|^(cold |warm |boiling )?water$|^ice$'
             || '|^(caster |granulated |white )?sugar$'
             || '|^(extra virgin |light )?olive oil$|^(vegetable|sunflower|rapeseed|neutral) oil$|^oil$'
           ) as basic
    from ing
  )
  select recipe_id,
         (count(*) filter (where have_it and not basic and not optional))::int as matched,
         (count(*) filter (where not basic and not optional))::int as total,
         coalesce(array_agg(name order by position) filter (where not have_it and not basic and not optional), '{}') as missing
  from scored
  group by recipe_id
  having count(*) filter (where have_it and not basic and not optional) > 0
  order by
    -- Ready to cook and near misses (0-2 missing) first, fewest missing at the top...
    least(count(*) filter (where not have_it and not basic and not optional), 3) asc,
    -- ...then by the share of ingredients you already have.
    (count(*) filter (where have_it and not basic and not optional))::numeric
      / greatest(count(*) filter (where not basic and not optional), 1) desc,
    matched desc
  limit 36;
$$;

grant execute on function public.match_recipes(text[], boolean) to anon, authenticated;

notify pgrst, 'reload schema';
