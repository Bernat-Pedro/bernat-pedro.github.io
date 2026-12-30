import { AirportProfile } from "@/components/AirportViews";
import { meta } from "@/lib/meta";
export const metadata = meta("Airport profile", "Runway layout, runway data, weather and route history for one airport.", "/airports/profile/");
export default function Page() { return <AirportProfile />; }
