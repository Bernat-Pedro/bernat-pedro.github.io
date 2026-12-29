import { JournalList } from "@/components/JournalList";
import { PageHead } from "@/components/ui";
import { meta } from "@/lib/meta";
export const metadata = meta("Journal", "Travel stories, destination guides and practical advice from the VOYAGE desk.", "/journal/", "lofoten-reine");
export default function Page() { return <><PageHead title="The journal">Stories, guides and practical advice for people who would rather go once and go well.</PageHead><div className="wrap pb-24"><JournalList /></div></>; }
