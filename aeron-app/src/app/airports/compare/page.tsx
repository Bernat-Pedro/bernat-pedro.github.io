import { AirportCompare } from "@/components/AirportViews";
import { PageHead } from "@/components/ui";
import { meta } from "@/lib/meta";
export const metadata = meta("Compare airports", "Compare runways, elevation and size of up to four airports, with layouts drawn at one scale.", "/airports/compare/");
export default function Page() { return <><PageHead title="Compare airports" /><AirportCompare /></>; }
