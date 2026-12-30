import type { Photo } from "./types";
import photosJson from "@/data/photos.json";
export const sitePhotos = photosJson as { hero: Photo; clouds: Photo };
const HOST = "https://thumb.wikimedia.org/wikipedia/commons/thumb/", WIDTHS = [330, 500, 960, 1280, 1920]; // Wikimedia serves these widths only
export const photoUrl = (m: Photo, w: number) => (w >= m.w ? `https://upload.wikimedia.org/wikipedia/commons/${m.p}` : `${HOST}${m.p}/${w}px-${m.p.split("/")[2]}`);
export const photoSet = (m: Photo) => WIDTHS.filter((w) => w < m.w).map((w) => `${photoUrl(m, w)} ${w}w`).join(", ");
export const photoPage = (m: Photo) => `https://commons.wikimedia.org/wiki/File:${m.p.split("/")[2]}`;
export const LICENCE: Record<string, string> = { "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/", "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/", "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/", "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/", "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/", CC0: "https://creativecommons.org/publicdomain/zero/1.0/", "GFDL 1.2": "https://www.gnu.org/licenses/old-licenses/fdl-1.2.html", "OGL v1.0": "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/" };
