import type { Metadata } from "next";
import { photoUrl, sitePhotos } from "./photo";
import type { Photo } from "./types";
import { SITE } from "./util";
export const meta = (title: string, description: string, path: string, photo: Photo = sitePhotos.hero): Metadata => ({
  title, description, alternates: { canonical: `${SITE}${path}` },
  openGraph: { title, description, type: "website", url: `${SITE}${path}`, siteName: "AERON", images: [photoUrl(photo, Math.min(1280, photo.w))] },
});
