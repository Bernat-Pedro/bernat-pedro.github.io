import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant/wght.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { SITE } from "@/data/site";
import { photoUrl } from "@/data/photos";
import { BASE } from "@/lib/util";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: { default: "VOYAGE: the world, beautifully discovered", template: "%s | VOYAGE" },
  description: "Find extraordinary places and plan unforgettable journeys. Destination guides, stays, experiences, an interactive map and a trip planner in one place.",
  icons: { icon: `${BASE}/favicon.svg` },
  openGraph: { siteName: "VOYAGE", type: "website", locale: "en_GB", images: [photoUrl("lofoten", 1280)] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#202321" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://thumb.wikimedia.org" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- settings must exist before the app starts */}
        <script src={`${BASE}/config.js`} />
      </head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
