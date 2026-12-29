import { FlightsView } from "@/components/FlightsView";
import { meta } from "@/lib/meta";
export const metadata = meta("Flights", "Set your route and dates, then compare live fares on the major flight search sites.", "/flights/", "borabora-aerial");
export default function Page() { return <FlightsView />; }
