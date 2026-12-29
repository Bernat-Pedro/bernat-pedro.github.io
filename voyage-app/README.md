# VOYAGE

Travel discovery and trip planning. Next.js, React, TypeScript, Tailwind CSS, Framer Motion, MapLibre and Supabase.

The source is in this folder. The finished site is in `../voyage/`, which GitHub Pages serves at bernatpedro.com/voyage/.

## Change something

```bash
npm install
npm run dev            # http://localhost:3000/voyage
npm run publish:site   # builds, then replaces ../voyage (your ../voyage/config.js is kept)
```

Then commit and push. Text, prices and places are plain data in `src/data/`.

## Switch on accounts

Until this is done, trips, saved places and collections are kept in each visitor's browser, and the site says so.

1. Open a Supabase project. It can be the one Savour and The Archive use: everything here lives in its own schema, `voyage`.
2. SQL Editor: run `supabase/schema.sql`.
3. Project Settings, Data API, Exposed schemas: add `voyage` and keep the ones already there.
4. Authentication, URL Configuration, Redirect URLs: add `https://bernatpedro.com/voyage/account/**`.
5. Put the project URL and the **publishable** key in `../voyage/config.js`. No rebuild is needed. Never use a secret or `service_role` key.

This turns on sign-up, sign-in, password recovery, profile photos and syncing between devices. It also stores newsletter addresses (`voyage.subscribers`) and contact messages (`voyage.messages`), which you read in the Supabase dashboard. Nothing sends the newsletter: that needs an email service.

In a shared project, a person's account works in every app that uses it. `node supabase/test-rules.mjs` checks that people cannot reach each other's data.

## Deploy to Vercel instead

Import the repository, set the root directory to `voyage-app` and add the environment variable `VOYAGE_BASE_PATH` with an empty value. Update `SITE.url` in `src/data/site.ts`.

## Where information comes from

| | Source |
|---|---|
| Weather | Open-Meteo, live, no key |
| Exchange rates | Frankfurter, live reference rates, no key |
| Map | OpenFreeMap, no key. Falls back to a bundled outline map |
| Flights | No provider. Distance and time are calculated, and fares open on Google Flights, Skyscanner or KAYAK |
| Stays | Editorial, with estimated price ranges and a link to a booking search |
| Photographs | Wikimedia Commons, loaded from Wikimedia. Credits at `/credits/` |

Social links appear in the footer once you add them to `SOCIAL` in `src/data/site.ts`.
