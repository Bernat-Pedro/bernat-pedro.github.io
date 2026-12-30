import { AircraftCompare } from "@/components/AircraftViews";
import { PageHead } from "@/components/ui";
import { meta } from "@/lib/meta";
export const metadata = meta("Compare aircraft", "Compare up to four aircraft side by side, with outlines drawn at one scale.", "/aircraft/compare/");
export default function Page() { return <><PageHead title="Compare aircraft" /><AircraftCompare /></>; }
