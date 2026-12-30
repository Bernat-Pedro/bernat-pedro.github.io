import { FlightPage } from "@/components/FlightPage";
import { meta } from "@/lib/meta";
export const metadata = meta("Flight", "Look up a flight number, callsign or aircraft registration to see its usual route and aircraft.", "/tracker/flight/");
export default function Page() { return <FlightPage />; }
