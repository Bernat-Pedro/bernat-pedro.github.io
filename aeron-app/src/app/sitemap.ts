import type { MetadataRoute } from "next";
import { aircraft, airlines } from "@/lib/catalog";
import { SITE } from "@/lib/util";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap { return ["/", "/tracker/", "/aircraft/", "/aircraft/compare/", "/airports/", "/airports/compare/", "/airlines/", "/about/", "/methodology/", "/sources/", "/privacy/", "/terms/", ...aircraft.map((a) => `/aircraft/${a.id}/`), ...airlines.map((a) => `/airlines/${a.icao.toLowerCase()}/`)].map((p) => ({ url: `${SITE}${p}` })); }
