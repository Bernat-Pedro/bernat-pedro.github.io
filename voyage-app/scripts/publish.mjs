// Copies the finished build to ../voyage, the folder that GitHub Pages serves at /voyage/.
// ../voyage/config.js is kept, because it may hold your Supabase settings.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const app = join(dirname(fileURLToPath(import.meta.url)), ".."), out = join(app, "out"), site = join(app, "..", "voyage");
if (!existsSync(join(out, "index.html"))) throw new Error("Run `npm run build` first.");
const cfg = join(site, "config.js"), keep = existsSync(cfg) ? readFileSync(cfg) : null;
rmSync(site, { recursive: true, force: true });
cpSync(out, site, { recursive: true });
if (keep) writeFileSync(cfg, keep);
console.log(`Published to ${site}`);
