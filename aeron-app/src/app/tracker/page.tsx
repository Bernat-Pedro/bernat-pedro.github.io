import { Tracker } from "@/components/Tracker";
import { meta } from "@/lib/meta";
export const metadata = meta("Flight tracker", "An interactive world map of flights with altitude, speed, heading and route. Every position shows its source and how fresh it is.", "/tracker/");
export default function Page() { return <Tracker />; }
