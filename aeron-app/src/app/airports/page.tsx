import facts from "@/data/facts.json";
import { AirportExplorer } from "@/components/AirportViews";
import { PageHead } from "@/components/ui";
import { meta } from "@/lib/meta";
export const metadata = meta("Airports", "Search thousands of airports by city, code, country, runway length or elevation, and see every runway layout.", "/airports/");
export default function Page() { return <><PageHead title="Airports" lead={`${facts.counts.airports.toLocaleString("en-GB")} airports with an IATA code that are large or have scheduled service.`} /><AirportExplorer /></>; }
