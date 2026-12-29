import type { NextConfig } from "next";

/**
 * Two ways to publish:
 *  - Static (default): `npm run publish:site` writes plain files to ../voyage for GitHub Pages at /voyage/.
 *  - Vercel: set VOYAGE_BASE_PATH to "" in the project's environment variables and deploy this folder.
 */
const basePath = process.env.VOYAGE_BASE_PATH ?? "/voyage";

const config: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};
export default config;
