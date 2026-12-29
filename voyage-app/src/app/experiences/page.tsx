import { ExperiencesView } from "@/components/ExperiencesView";
import { meta } from "@/lib/meta";
export const metadata = meta("Experiences", "Walks, meals, museums and mornings worth travelling for, by category and destination.", "/experiences/", "serengeti-balloon");
export default function Page() { return <ExperiencesView />; }
