import type { Metadata } from "next";
import { photoUrl, type PhotoId } from "@/data/photos";
import { SITE } from "@/data/site";
export const meta = (title: string, description: string, path: string, photo: PhotoId = "lofoten", type: "website" | "article" = "website"): Metadata => ({
  title, description, alternates: { canonical: `${SITE.url}${path}` },
  openGraph: { title, description, type, url: `${SITE.url}${path}`, siteName: "VOYAGE", images: [photoUrl(photo, 1280)] },
});
