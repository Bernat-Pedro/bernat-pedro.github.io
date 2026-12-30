import Link from "next/link";
import { Prose } from "@/components/Prose";
import { meta } from "@/lib/meta";
export const metadata = meta("About", "What AERON is, who it is for and what comes next.", "/about/");
export default function Page() { return <Prose title="About AERON" lead="Aviation is recorded in hundreds of places. AERON connects them, so one question leads to the next.">
  <p>A flight leads to its aircraft, the aircraft to its specifications, an airport to its runways and an airline to its hubs. You can start anywhere.</p>
  <h2>What works today</h2><ul><li>A flight tracker, with a list view and a page for every flight.</li><li>Lookup of real flight numbers and aircraft registrations.</li><li>Profiles and comparison for aircraft and airports, and an airline directory.</li></ul>
  <h2>What is not here yet</h2><p>A route explorer, traffic analytics, aviation news, accounts, saved items and alerts are planned. They are not in the menu until they work.</p>
  <h2>What it is not for</h2><p>AERON is for exploring and learning. It is not approved for navigation, flight planning or any operational decision.</p><p>Read <Link href="/methodology/">how the data is handled</Link> or see <Link href="/sources/">every source</Link>.</p></Prose>; }
