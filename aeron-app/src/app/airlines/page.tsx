import { AirlineExplorer } from "@/components/AirlineViews";
import { PageHead } from "@/components/ui";
import { meta } from "@/lib/meta";
export const metadata = meta("Airlines", "A searchable airline directory with codes, hubs, alliances and founding years.", "/airlines/");
export default function Page() { return <><PageHead title="Airlines" lead="Codes, hubs, alliances and history for airlines on six continents." /><AirlineExplorer /></>; }
