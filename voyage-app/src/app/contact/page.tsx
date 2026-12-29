import { ContactForm } from "@/components/ContactForm";
import { PageHead } from "@/components/ui";
import { meta } from "@/lib/meta";
export const metadata = meta("Contact", "Send VOYAGE a correction, a suggestion or a question.", "/contact/");
export default function Page() { return <><PageHead title="Contact">Found a mistake in a guide, or a place we should know about? Write to us.</PageHead><div className="wrap max-w-[84rem] pb-24"><div className="max-w-2xl"><ContactForm /></div></div></>; }
