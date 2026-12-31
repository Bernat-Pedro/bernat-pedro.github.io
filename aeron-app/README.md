# AERON

Global aviation explorer: flight tracker, aircraft, airports and airlines. Next.js (static export), React, TypeScript, Tailwind CSS and MapLibre.

The source is in this folder. The finished site is in `../aeron/`, which GitHub Pages serves at bernatpedro.com/aeron/. Progress against the specification is in [CHECKLIST.md](CHECKLIST.md).

## Change something

```bash
npm install
npm run dev            # http://localhost:3000/aeron
npm run typecheck
npm test
npm run publish:site   # builds, then replaces ../aeron (your ../aeron/config.js is kept)
```

## Switch on real flight positions

A web page cannot call the position networks directly: they block it or need a secret key. The small relay in `supabase/functions/aeron-flights` does it instead. It needs no key and stores nothing. Any Supabase project works, including the one you already use.

1. Install the Supabase CLI and run `supabase login`.
2. From this folder: `supabase functions deploy aeron-flights --no-verify-jwt --project-ref YOUR_PROJECT_REF`
3. Open `https://YOUR_PROJECT_REF.supabase.co/functions/v1/aeron-flights?lat=41.3&lon=2.1&dist=60`. You should see a list of aircraft.
4. Put the address, without the part from `?`, in `../aeron/config.js` as `relayUrl`. Commit and push. No rebuild is needed.

`--no-verify-jwt` makes the relay public. It only answers three narrow, checked questions, but each call counts towards your Supabase quota.

The relay already runs in the Savour project (function `aeron-flights`). After changing its code, deploy it again.

Positions come from adsb.lol volunteers, with adsb.fi as a backup. adsb.fi allows personal, non-commercial use only and must stay credited. Live view covers up to 250 nautical miles around the centre of the map, not the whole world at once.

## Swap the flight provider

Implement `FlightProvider` in `src/lib/flights.ts`. The interface uses nothing else.

## Data

`python3 scripts/build-data.py <folder>` (needs PyYAML) rebuilds every data file. The folder must hold `airports.csv`, `runways.csv`, `countries.csv` and `regions.csv` from OurAirports, `airlines.dat`, `routes.dat`, `planes.dat` and `oairports.dat` (their `airports.dat`) from OpenFlights, and a clone of `junzis/openap` in `oap/`. Aircraft, airline and photo tables are in `scripts/*.psv`.

A value that a source does not give stays empty and shows as "Not available". Do not fill gaps by guessing.

## Browser checks

Serve the build at `/aeron`, then run `python3 tests/browser.py http://127.0.0.1:PORT/aeron` (needs Playwright for Python).

## Vercel instead

Set the root directory to `aeron-app` and add `AERON_BASE_PATH` with an empty value.
