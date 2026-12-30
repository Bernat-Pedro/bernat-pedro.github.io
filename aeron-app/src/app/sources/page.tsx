import { Prose } from "@/components/Prose";
import { aircraft } from "@/lib/catalog";
import { meta } from "@/lib/meta";
import { LICENCE, photoPage, sitePhotos } from "@/lib/photo";
export const metadata = meta("Sources and credits", "Every data source and photograph used in AERON, with its licence.", "/sources/");
const S: [string, string, string, string][] = [
  ["OurAirports", "https://ourairports.com/data/", "Airports, runways, countries and regions. Copied 30 December 2026.", "Public domain"], ["OpenFlights", "https://openflights.org/data.php", "Route network of June 2014 and airport time zones", "Open Database License"],
  ["Wikidata", "https://www.wikidata.org", "Airline founding years, headquarters, hubs and alliances. Read 30 December 2026.", "CC0"], ["Wikipedia", "https://en.wikipedia.org", "Aircraft dimensions, weights, range and first flights. Each profile links to its article.", "CC BY-SA 4.0"],
  ["OpenAP, TU Delft", "https://github.com/junzis/openap", "Cruise speed, ceiling, engines and some dimensions", "LGPL 3.0"], ["Airbus", "https://www.airbus.com", "A220-300 figures", "Published facts and figures"], ["adsb.lol", "https://adsb.lol", "Aircraft positions, when the live source is connected", "Open Database License"], ["adsbdb", "https://www.adsbdb.com", "Usual route of a callsign, and registration records", "Community database"],
  ["Open-Meteo", "https://open-meteo.com", "Weather at airports", "CC BY 4.0"], ["OpenFreeMap and OpenStreetMap", "https://openfreemap.org", "Map tiles", "Open Database License"], ["Natural Earth", "https://www.naturalearthdata.com", "Outline map used as a fallback", "Public domain"]];
export default function Page() {
  const ph = [{ t: "Home page, A380", p: sitePhotos.hero }, { t: "Home page, clouds", p: sitePhotos.clouds }, ...aircraft.filter((a) => a.photo).map((a) => ({ t: `${a.maker} ${a.name}`, p: a.photo! }))];
  return <Prose title="Sources and credits" lead="AERON is built on work that other people chose to share."><h2>Data</h2><div className="overflow-x-auto"><table className="tbl min-w-[40rem]"><thead><tr><th>Source</th><th>Used for</th><th>Terms</th></tr></thead><tbody>{S.map(([n, u, w, l]) => <tr key={n}><th scope="row"><a href={u}>{n}</a></th><td>{w}</td><td>{l}</td></tr>)}</tbody></table></div>
    <h2>Photographs</h2><p>All photographs come from Wikimedia Commons and are cropped to fit.</p><div className="mt-3 overflow-x-auto"><table className="tbl min-w-[36rem]"><thead><tr><th>Subject</th><th>Photographer</th><th>Licence</th></tr></thead><tbody>{ph.map(({ t, p }) => <tr key={t}><th scope="row"><a href={photoPage(p)}>{t}</a></th><td>{p.by}</td><td>{LICENCE[p.lic] ? <a href={LICENCE[p.lic]}>{p.lic}</a> : p.lic}</td></tr>)}</tbody></table></div></Prose>; }
