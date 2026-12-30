import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist/wght.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { photoUrl, sitePhotos } from "@/lib/photo";
import { BASE, SITE } from "@/lib/util";
export const metadata: Metadata = {
  metadataBase: new URL(`${SITE}/`), title: { default: "AERON: global aviation intelligence", template: "%s | AERON" },
  description: "Explore aircraft, airports, airlines and flight activity through one aviation platform with sourced data.",
  icons: { icon: `${BASE}/favicon.svg` }, openGraph: { siteName: "AERON", type: "website", locale: "en_GB", images: [photoUrl(sitePhotos.hero, 1280)] }, twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0a1422" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="preconnect" href="https://thumb.wikimedia.org" />
    {/* eslint-disable-next-line @next/next/no-sync-scripts -- settings must exist before the app starts */}
    <script src={`${BASE}/config.js`} /></head><body><Shell>{children}</Shell></body></html>;
}
