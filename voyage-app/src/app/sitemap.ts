import type { MetadataRoute } from "next";
import { destinations } from "@/data/destinations";
import { stays } from "@/data/stays";
import { articles } from "@/data/journal";
import { collections } from "@/data/collections";
import { SITE } from "@/data/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/explore/", "/stays/", "/experiences/", "/flights/", "/planner/", "/map/", "/collections/", "/budget/", "/journal/", "/about/", "/philosophy/", "/contact/", "/privacy/", "/terms/", "/credits/", ...destinations.map((d) => `/explore/${d.id}/`), ...stays.map((s) => `/stays/${s.id}/`), ...articles.map((a) => `/journal/${a.id}/`), ...collections.map((c) => `/collections/${c.id}/`)].map((p) => ({ url: SITE.url + p }));
}
