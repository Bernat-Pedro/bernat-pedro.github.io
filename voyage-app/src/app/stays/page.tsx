import { StaysView } from "@/components/StaysView";
import { meta } from "@/lib/meta";
export const metadata = meta("Stays", "Hotels, lodges, ryokans and desert camps with a reason to exist, one for each VOYAGE destination.", "/stays/", "marrakech-mamounia");
export default function Page() { return <StaysView />; }
