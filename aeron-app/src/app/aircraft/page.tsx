import { AircraftExplorer } from "@/components/AircraftViews";
import { PageHead } from "@/components/ui";
import { meta } from "@/lib/meta";
export const metadata = meta("Aircraft", "Airliners, regional and business jets, freighters, light aircraft, helicopters and military transports, with sourced specifications.", "/aircraft/");
export default function Page() { return <><PageHead title="Aircraft" lead="From a four-seat Skyhawk to the A380. Filter by what matters to you, or tick up to four to compare them." /><AircraftExplorer /></>; }
