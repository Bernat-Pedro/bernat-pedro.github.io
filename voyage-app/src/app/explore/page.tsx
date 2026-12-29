import { ExploreView } from "@/components/ExploreView";
import { meta } from "@/lib/meta";
export const metadata = meta("Explore destinations", "Browse destinations by season, travel style, climate, continent and budget.", "/explore/", "dolomites");
export default function Page() { return <ExploreView />; }
