# Implementation checklist

## Done
- [x] Phase 1: brand, logo, tokens, navigation, home page, footer, metadata, sitemap
- [x] Phase 2: aircraft (46), airports (4,031), airlines (127), profiles, filters, aircraft and airport comparison, universal search, metric and imperial units
- [x] Phase 3: map, clustering, filters, layers, globe, full screen, list view, flight panel, flight pages, flight number and registration lookup, freshness labels, provider adapters
- [x] Pulled forward: airport weather, privacy, terms, sources, methodology

## Waiting for you
- [ ] Deploy the relay to switch on real positions (README)

## Next
- [ ] Phase 4: route explorer, intelligence and analytics, fuller weather
- [ ] Phase 5: news, accounts, saved items, collections, My AERON
- [ ] Phase 6: alerts, email
- [ ] Phase 7: formal accessibility audit, social preview images

## Known limits
- Airport profiles share one page (`/airports/profile/?code=BCN`), because 4,031 pages would add hundreds of megabytes to the repository. Search engines will not index each airport.
- The open route network dates from June 2014. No open source was found for current fleets, schedules or airport traffic.
- Eight aircraft have no photograph and show a scale outline.
- Wikidata hub lists are incomplete for some airlines.
- GitHub Pages cannot set security headers.
