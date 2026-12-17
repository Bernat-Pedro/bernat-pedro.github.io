# Savour

**Discover something delicious.** Savour is a recipe-sharing community for home cooks: discover recipes, cook along step by step, save favourites to your cookbook, and publish your own.

Built with React, TypeScript, Vite, Tailwind CSS and Supabase (Postgres, Auth, Storage, Row Level Security).

---

## Features

- **Discover**: full-text search across titles, cuisines and ingredients (partial words work, e.g. "chick" finds chickpeas and chicken). Filter by category, time, difficulty and dietary needs, and sort by newest, most loved, top rated or quickest. Filters live in the URL, so searches can be shared.
- **Recipe pages**: serving scaler with kitchen-friendly fractions, ingredient checklist and step ticks that are remembered on the device, step timers with a chime, cook's notes, printing and sharing.
- **Cooking mode**: full-screen, one step at a time, large type, timers, an ingredients drawer, arrow-key navigation, and the screen stays awake.
- **Create & edit**: drafts or publish, cover photo upload with drag and drop, ingredient sections, reordering, paste-a-list (it parses "1 ½ cups flour, sifted" for you), per-step timers, validation, and a warning before you leave with unsaved changes.
- **Community**: accounts, public profiles, follow cooks, a "from cooks you follow" feed, likes, saves, and star reviews.
- **Your kitchen**: cookbook of saved recipes (searchable), your recipes and drafts, profile and password settings.
- **Starter content**: 12 complete recipes from the "Savour Kitchen" account, so the site isn't empty on day one.

## How it fits into bernatpedro.com

```
bernat-pedro.github.io/
├── savour-app/        ← Savour's source code (this folder)
├── savour/            ← the built site GitHub Pages serves at bernatpedro.com/savour/
├── savour-config.js   ← your Supabase URL + publishable key (edit this, no rebuild needed)
├── 404.html           ← sends deep links like /savour/recipes/… to Savour
└── index.html         ← your homepage (has the "Savour" links)
```

GitHub Pages has no build step, so the compiled site in `savour/` is committed to the repo.

## Setup

### 1. Create the database

In your Supabase project, open **SQL Editor** and run these two files in order:

1. `supabase/migrations/20261217000000_savour_schema.sql`: tables, triggers, Row Level Security, storage buckets and policies, plus the `save_recipe` and `search_recipes` functions.
2. `supabase/seed.sql`: optional starter recipes.

Both are safe to run more than once.

### 2. Add your keys

Open `savour-config.js` in the root of the website repo and paste your **Project URL** and **publishable (anon) key** from *Project Settings → API*. Never use the `service_role` / secret key.

### 3. Auth settings

In *Authentication → URL Configuration*:

- **Site URL:** `https://bernatpedro.com/savour/`
- **Redirect URLs:** `https://bernatpedro.com/savour/` and `https://bernatpedro.com/savour/reset-password` (add the `http://localhost:5173/savour/…` versions too if you develop locally)

## Changing the app

```bash
cd savour-app
npm install
npm run dev        # http://localhost:5173/savour/ (reads keys from savour-app/.env, see .env.example)
npm run build      # type-checks, then rebuilds ../savour
```

After `npm run build`, commit both `savour-app/` and `savour/`, then push.

## Project structure

```
src/
  components/
    brand/      Savour logo and wordmark
    layout/     App shell, navbar, mobile nav, footer, auth layout
    ui/         Button, Field/Input/Select/Textarea, Dialog, Avatar, Chip, feedback states
    recipe/     Cards, covers, ingredient list, method, timers, cooking mode, reviews
    forms/      Recipe form, image upload
  context/      Auth provider (session + profile)
  hooks/        Data hooks (TanStack Query), interactions, cooking progress, timers
  lib/          Supabase client, query keys, constants, formatting, ingredient parser
  pages/        Route components (lazy-loaded)
  routes/       Protected / guest route guards
  schemas/      Zod validation (auth, profile, recipe, review)
  services/     All Supabase calls: recipes, interactions, reviews, profiles, storage
  types/        Database and domain types
supabase/
  migrations/   Schema, RLS, storage, functions
  seed.sql      Starter recipes
```

## Security model

- Every table has Row Level Security. Drafts are only visible to their author, and saves and likes are private to each user.
- People can only edit or delete their own recipes, reviews and profile, and can't review their own recipes.
- Like, save and rating counters are kept by database triggers and can't be written by clients.
- Recipes and their ingredients and steps are saved in one transaction (`save_recipe`), so a recipe is never left half-written.
- Uploads go to `<user-id>/…` folders. Storage policies stop anyone writing to someone else's folder, and file type and size limits are enforced by the bucket.

## Regenerating types

If you change the schema:

```bash
npx supabase gen types typescript --project-id <your-ref> > src/types/database.ts
```
