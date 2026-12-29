import { Planner } from "@/components/Planner";
import { meta } from "@/lib/meta";
export const metadata = meta("Trip planner", "Build an itinerary day by day, with stays, experiences, notes, a map and a running budget.", "/planner/", "kyoto");
export default function Page() { return <Planner />; }
