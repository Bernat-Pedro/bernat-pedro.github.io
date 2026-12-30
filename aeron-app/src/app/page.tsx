import type { Metadata } from "next";
import { Airports, Featured, Find, GlobePreview, Hero, Honest, Oldest, Sizes } from "@/components/Home";
import { SITE } from "@/lib/util";
export const metadata: Metadata = { alternates: { canonical: `${SITE}/` } };
export default function Page() { return <><Hero /><Find /><GlobePreview /><Sizes /><Airports /><Featured /><Oldest /><Honest /></>; }
