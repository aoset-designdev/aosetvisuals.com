// scripts/check-pwa-build.mjs
//
// Runs after `astro build` (see the "build" script in package.json) and fails
// the build if the PWA output is broken. It guards the AstroPWA() wrapper in
// astro.config.mjs: if a @vite-pwa/astro update stops honouring it, sw.js
// would silently land in the unserved dist/ again and the site would lose
// offline support without any error.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { posix } from "node:path";

const { join } = posix; // forward slashes in messages on every OS

const DIST = "dist";
const CLIENT = join(DIST, "client"); // the served root
const PRECACHE_BUDGET_BYTES = 300 * 1024; // keep the precache lightweight
const OFFLINE_FALLBACKS = ["/en/offline", "/es/offline"];

const errors = [];
const fail = (msg) => errors.push(msg);

// 1. Required PWA files in the served root
for (const file of ["sw.js", "registerSW.js", "manifest.webmanifest"]) {
  if (!existsSync(join(CLIENT, file))) fail(`missing ${CLIENT}/${file}`);
}

// 2. No service worker files in the unserved dist/ root
for (const file of readdirSync(DIST)) {
  if (file === "sw.js" || /^workbox-.*\.js$/.test(file)) {
    fail(`${DIST}/${file} exists: the PWA plugin wrote outside ${CLIENT} (check the AstroPWA() wrapper)`);
  }
}

const swPath = join(CLIENT, "sw.js");
if (existsSync(swPath)) {
  const sw = readFileSync(swPath, "utf8");

  // 3. The Workbox runtime that sw.js imports must exist next to it
  for (const [, file] of sw.matchAll(/importScripts\(\s*[`"']\.?\/?([^`"']+)[`"']/g)) {
    if (!existsSync(join(CLIENT, file))) fail(`sw.js imports missing ${CLIENT}/${file}`);
  }

  // 4. Every precached URL must resolve to a built file; total within budget
  const urls = [...sw.matchAll(/\burl:\s*[`"']([^`"']+)[`"']/g)].map((m) => m[1]);
  if (urls.length === 0) fail("no precache entries found in sw.js");

  const resolve = (url) => {
    const path = url.replace(/^\//, "");
    return [path, join(path, "index.html"), `${path}.html`]
      .map((p) => join(CLIENT, p))
      .find((p) => existsSync(p) && statSync(p).isFile());
  };

  let total = 0;
  for (const url of urls) {
    const file = resolve(url);
    if (!file) fail(`precache entry "${url}" has no file in ${CLIENT}`);
    else total += statSync(file).size;
  }

  // 5. The offline fallback pages must be precached under the exact keys
  //    the NetworkFirst routes use (precacheFallback.fallbackURL)
  const keys = new Set(urls.map((u) => "/" + u.replace(/^\//, "")));
  for (const fallback of OFFLINE_FALLBACKS) {
    if (!keys.has(fallback)) fail(`offline fallback "${fallback}" is not a precache key`);
    if (!sw.includes(`fallbackURL:\`${fallback}\``) && !sw.includes(`fallbackURL:"${fallback}"`)) {
      fail(`sw.js has no route falling back to "${fallback}"`);
    }
  }

  if (total > PRECACHE_BUDGET_BYTES) {
    fail(`precache is ${(total / 1024).toFixed(1)} KiB, over the ${PRECACHE_BUDGET_BYTES / 1024} KiB budget`);
  }

  if (errors.length === 0) {
    console.log(`PWA check passed: ${urls.length} precache entries, ${(total / 1024).toFixed(1)} KiB`);
  }
}

if (errors.length > 0) {
  console.error("PWA check failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
