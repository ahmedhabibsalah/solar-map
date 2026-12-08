// Copies MapLibre's worker into /public so the browser can load it at a stable URL.
// Runs automatically after `npm install` (see "postinstall" in package.json).
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve("maplibre-gl/package.json"));
const src = join(pkgDir, "dist", "maplibre-gl-worker.mjs");
const dest = join(process.cwd(), "public", "maplibre-gl-worker.mjs");

mkdirSync(dirname(dest), { recursive: true });
copyFileSync(src, dest);
console.log("[maplibre] worker copied to public/maplibre-gl-worker.mjs");
