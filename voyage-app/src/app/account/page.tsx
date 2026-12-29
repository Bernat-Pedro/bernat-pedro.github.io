import { Account } from "@/components/Account";
import { meta } from "@/lib/meta";
export const metadata = { ...meta("Your VOYAGE", "Your trips, saved places, collections and profile.", "/account/"), robots: { index: false } };
export default function Page() { return <Account />; }
