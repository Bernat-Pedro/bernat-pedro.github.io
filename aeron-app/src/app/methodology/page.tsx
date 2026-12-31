import { Fresh } from "@/components/ui";
import { Prose } from "@/components/Prose";
import { FRESHNESS, type Freshness } from "@/lib/freshness";
import { meta } from "@/lib/meta";
export const metadata = meta("Methodology", "How AERON labels freshness, handles missing data, computes distances and simulates demonstration flights.", "/methodology/");
export default function Page() { return <Prose title="Methodology" lead="How a number gets onto the screen, and what we do when there is no number.">
  <h2>Freshness labels</h2><p>One rule decides the label for every position.</p><dl className="mt-4 max-w-2xl">{(Object.keys(FRESHNESS) as Freshness[]).map((k) => <div key={k} className="row grid gap-1 py-3 sm:grid-cols-[11rem_1fr]"><dt><Fresh state={k} /></dt><dd className="text-mute">{FRESHNESS[k].means}</dd></div>)}</dl>
  <h2>Positions</h2><p>Aircraft broadcast their position by radio. Volunteers receive it and share it through networks such as adsb.lol and adsb.fi. We ask adsb.lol first and adsb.fi if it does not answer. Coverage is good over Europe and North America and thin over oceans, so an empty map does not mean an empty sky. We draw the position that was received and do not predict where an aircraft went next.</p>
  <h2>Demonstration flights</h2><p>The tracker can also show simulated flights named DEMO001 and up. The globe on the home page uses them. They run between real airports at typical speeds, computed from the clock. No airline or registration is attached to them. If the live source fails, we keep the last real positions and mark them as cached. We never fill the gap with simulated ones.</p>
  <h2>Missing values</h2><p>If a source gives no value, the page says “Not available”. In filters, a missing range or seat count does not match a minimum.</p>
  <h2>Distances, paths and times</h2><p>Distances are great-circle distances on a spherical Earth, accurate to about 0.5%. The dashed line on the map is that shortest path, not a filed route. Flight times assume 850 km/h plus 30 minutes.</p>
  <h2>Drawings</h2><p>Runway layouts use the surveyed coordinates of each runway end. Aircraft outlines use only length and wingspan. The shape of wings, tails and engines is generic, so use them to judge size, not form.</p>
  <h2>Route history</h2><p>The only open global route dataset we found was last updated in June 2014. We show it with that date and do not use it to say what flies today. Seven airlines are filed there under old or shared codes. We matched them by IATA code after checking that their main airports agree.</p></Prose>; }
