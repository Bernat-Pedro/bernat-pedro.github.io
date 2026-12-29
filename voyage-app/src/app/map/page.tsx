import { WorldMap } from "@/components/WorldMap";
import { meta } from "@/lib/meta";
export const metadata = meta("World map", "Every VOYAGE destination, stay and experience on one interactive map, with your saved places and trips.", "/map/", "azores");
export default function Page() { return <WorldMap />; }
