# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Conventions

- This repo uses **pnpm** only. Never use `npm` or `yarn`, and never create `package-lock.json` or `yarn.lock`.
- pnpm is pinned with `packageManager` in `package.json` (`pnpm@9.15.3`). Upgrade it on purpose, together with the lockfile. The committed `.npmrc` sets `node-linker=isolated` (pnpm's default, which Cloudflare uses), overriding any global pnpm config such as `node-linker=hoisted`. After changing the linker, reinstall with `pnpm install --config.confirmModulesPurge=false`.
- For UI, CSS and motion changes, load the installed `apple-design` skill (Apple HIG: interaction, spring motion, typography, reduced motion) and the `frontend-design` skill before writing code.

## Commands

- `pnpm dev` — Astro dev server (bound to all interfaces via `--host`)
- `pnpm build` — build into `dist/client` (static files, the served root) and `dist/server` (worker entry), then run `scripts/check-pwa-build.mjs`. The script fails the build if the PWA output is broken: missing or misplaced `sw.js`/manifest, a precache entry without a file, missing offline fallbacks, or a precache over 300 KB. If it fails, fix the cause; don't loosen the check.
- `pnpm preview` — `astro preview` of the built site on the Cloudflare runtime (server routes, `_redirects`, the 404 page and the service worker work here; `astro dev` has no service worker)
- `pnpm run deploy` — `pnpm build` then `wrangler deploy` (manual deploy; production normally deploys through Workers Builds on push)
- `pnpm check` — `astro check` (type checking of `.astro` and `.ts`); this is the only verification step, there is no test suite or linter

## Stack and deployment

Astro 7 + Tailwind v4 (via `@tailwindcss/vite`, no `tailwind.config`) + strict TypeScript, deployed as a **Cloudflare Worker with Static Assets** (Free plan) through `@astrojs/cloudflare` v14, which no longer supports Pages. Config is the root `wrangler.jsonc` (`main: @astrojs/cloudflare/entrypoints/server`, assets from `./dist`). The adapter writes the resolved config to `dist/server/wrangler.json`, which `wrangler deploy` uses. Requests that match a file in `dist/client` are served as assets without running the Worker. Only the server routes and unmatched URLs (rendered as the prerendered 404 page) invoke it. `compatibility_date` must not be newer than the installed `workerd` supports, or the build's prerender step fails. Import alias: `@/*` → `src/*`.

- `output: "static"`: every page is prerendered unless it opts out with `export const prerender = false`. Only `src/pages/api/connect.ts` and `src/pages/connect/contact.vcf.ts` are server-rendered.
- Image service is `compile`: `<Image />`/`<Picture />` from imported `src/assets/` files are optimized with sharp at build time into `dist/client/_astro/`, and nothing is resized at runtime. Never use `imageService: "cloudflare"`, because it bills for `/cdn-cgi/image` resizing. Import images as modules. Don't reference `src/assets` paths in strings or CSS `url()`. Identical source files are deduplicated by content hash, so two projects that share one hero file get the same URL.
- PWA via `@vite-pwa/astro` v2 (`generateSW`, configured in `astro.config.mjs`). `src/layouts/Layout.astro` loads `/registerSW.js` in production builds only. The local `AstroPWA()` wrapper in the config makes the plugin write to `dist/client`. Without it, v2.0.5 emits `sw.js` into the unserved `dist/` for `output: "static"` + adapter builds. Keep the wrapper until upstream fixes that. `@vite-pwa/astro` is pinned to exactly `2.0.5` because the wrapper depends on its internals. Upgrade it deliberately, then confirm `pnpm build` (including the PWA check) still passes. Keep `output: "static"` so new pages default to prerendered, which means no Worker cost.
  - The precache is kept lightweight on purpose (~200 KB): main CSS, latin fonts, favicons, the manifest and the `/en/offline` + `/es/offline` pages. Don't add images, page HTML or `_astro/*.js` to `globPatterns`.
  - `skipWaiting`, `clientsClaim` and `cleanupOutdatedCaches` are set explicitly in `generateSW`, so a deploy takes over returning visitors' open tabs at once instead of leaving an old worker in control. Keep all three.
  - Navigations use NetworkFirst with no app-shell fallback (`navigateFallback: null`). Fresh HTML shows up right after a deploy, real 404s pass through, and the localized offline page appears only on a network error. The `precacheFallback` URLs must match the precache keys exactly (no trailing slash).
  - `_astro/*` images and JS/CSS are cached CacheFirst on first use (they're hashed and immutable). Other fonts and images are cached at runtime.
  - The navigation `urlPattern` functions are serialized into `sw.js`, so keep them self-contained. Exclude new server routes there, as `/`, `/api/*` and `.vcf` are.
- `public/_redirects` is applied by Workers Static Assets (asset requests only). There is no `_headers`, because it doesn't apply to Worker responses. Server routes set their own headers.
- Astro sessions are unused, but the config sets `session.driver` to `sessionDrivers.lruCache()` (in-memory). Without it, the Cloudflare adapter defaults to KV sessions and needs a `SESSION` KV binding. Astro 7 has no null driver and deprecates string drivers.

### Environment variables

Server routes read env with `import { env } from "cloudflare:workers"` (Astro 6+ removed `locals.runtime.env`). The module is typed in `src/env.d.ts` with every variable optional; add new variables there. Locally they come from `.dev.vars` (gitignored). In production they are set on the Worker in the Cloudflare dashboard (Settings → Variables and Secrets). `keep_vars: true` in `wrangler.jsonc` stops deploys from deleting them.
- `GOOGLE_SHEET_WEBHOOK_URL`: the contact form `POST /api/connect` forwards submissions to this webhook
- `VCARD_FN`, `VCARD_N`, `VCARD_ORG`, `VCARD_TEL`, `VCARD_EMAIL`, `VCARD_URL`: used by `GET /api/connect` and `/connect/contact.vcf`

## Architecture

### i18n routing

Locales are `en` and `es` (`src/i18n/config.ts`), with `prefixDefaultLocale: true`. All public pages live under `src/pages/[locale]/` and must export `getStaticPaths` (use `getLocalePaths()` from `src/i18n/utils.ts`, or `flatMap` over `locales` for nested dynamic routes). `/` → `/en/` is a 302 from `public/_redirects`. On Astro 7 the i18n `redirectToDefaultLocale` route takes priority at `/`, so `src/pages/index.astro` is not rendered. The build warns "conflicts with higher priority route `/`", which is expected.

- UI strings: `src/i18n/languages/en.ts` is the **source of truth**. `TranslationSchema` is derived from it (`DeepStringify<typeof en>`), and `es.ts` must satisfy that shape. Add a key to `en.ts` first, then mirror it in `es.ts`.
- Use `useTranslations(locale)`, `localizePath(locale, path)` and `switchLocalePath(url, locale)` from `src/i18n/utils.ts`. Don't hand-build locale URLs.

### Studies, sectors and copy

The site positions AOSET Visuals as a Miami atelier for visual direction, spatial capture (3D Gaussian splatting) and custom web architecture. Copy rules (approved by the owner): calm, selective atelier tone, no superlatives or urgency; Spanish uses usted. First contact is a written inquiry; calls, video meetings and site visits are scheduled only after the inquiry is reviewed (the old "private briefing" wording is retired; the nav key is still `nav.briefing`). The portfolio section is named Work / Proyectos (URL `/work`; code keys stay `studies` and `nav.studies`). Each entry carries a kind label: self-initiated entries are "Studio study" / "Estudio propio"; client projects, listed only with written permission, are "Commission" / "Encargo". The self-initiated note stays under the heading while any studio study is listed. Aerial/FPV is mentioned as "selective aerial and FPV perspectives", with no certification caveat (owner's decision). Don't claim Gaussian splatting inherently preserves reflections on glass, lacquer or water. Never imply survey-grade measurement or insurer acceptance. Never name a real business, vessel or aircraft without written permission.

- `src/data/studies.ts`: registry of Work entries (`key`, `slug`, `sector`, `kind`, `status`). Copy is in `t.studies.items[key]`; the label comes from `t.studies.labels[kind]`. `in-production` studies are listed without a link. When the first one is published, add `src/pages/[locale]/work/[slug].astro` building only `published` entries (the Studies list already links those).
- `src/data/sectors.ts`: the five sectors in order, with the anchor `id` on `/[locale]/sectors` and the English `formValue` the contact form sends.
- `src/data/heroStill.ts`: optional full-width hero image (`null` = type-only hero). A stock photo must never carry a study label.
- Pages: `/[locale]/` (Hero, Studies, SectorsList, About `#about`, Closing), `/[locale]/work` (Work index), `/[locale]/sectors`, `/[locale]/contact` (commission inquiry form). Removed project URLs and `/[locale]/studies` 301 to `/[locale]/work/` in `public/_redirects`.
- The contact form requires `organization` and `location` (screening) and sends an optional `sector`; there is no Subject field. `POST /api/connect` forwards them, plus a `subject` it derives from organization and sector, to the Google Sheet webhook, whose Apps Script must have matching columns. The endpoint does not require organization or location, because the /connect form posts without them.

### SEO and structured data

- `site` is set in `astro.config.mjs`; canonical, hreflang, Open Graph, JSON-LD and the sitemap build absolute URLs from it.
- `localizePath()` always returns trailing-slash URLs (`/en/work/`). Pages are served there; a link without the slash costs a 307 first, and an hreflang alternate without it points at a redirect. Pass hashes separately.
- `Layout` emits `en`, `es` and `x-default` (the page's own English URL) alternates only on indexable pages under `/en/` or `/es/`: never on the 404 page, noindex pages (`/[locale]/offline`, `/connect`, `/finance`) or pages outside the locale tree.
- `src/components/StructuredData.astro`: `ProfessionalService` + `WebSite` JSON-LD on indexable localized pages, built with `JSON.stringify` and `<` escaped. Facts only (Miami without a street address, the contact details shown on /contact, no `sameAs` until social links are real).
- `src/pages/sitemap.xml.ts`: prerendered sitemap of the public pages in both locales with hreflang alternates; published studies are added from `src/data/studies.ts`. Add new public pages to its `PAGES` list.
- `public/robots.txt`: allows all crawling, links the sitemap, and sets `Content-Signal: search=yes, ai-input=yes, ai-train=no` (owner's decision). Cloudflare's managed robots.txt, if enabled, prepends its own text. Don't `Disallow` noindex pages (`/connect`, `/finance`): crawlers must fetch them to see the noindex.

### Styling and theming

`src/styles/global.css` is a reusable "blueprint". Per-project values (brand primitives, font, semantic light/dark tokens) live in **§1 PROJECT CONFIG**; the sections below it are framework code that reads from §1. Components use the semantic Tailwind tokens (`bg-surface`, `bg-surface-elevated`, `text-text`, `text-text-muted`, `border-border`, `text-accent`, `text-signature`, `text-success`/`text-danger` for form feedback, `brand-*`) and do not use raw hex values. Headings and their opening paragraphs use the shared type styles in §8: `page-title` + `page-lead` for a page h1 (Work, Sectors, Contact, offline) and `section-title` + `section-lead` for sections (home sections, Closing, 404 blocks); only the Hero headline keeps its own display scale.

Dark mode is a custom variant keyed on `[data-theme="dark"]` on `<html>`, set by an inline script in `src/layouts/Layout.astro` and persisted in `localStorage` under `aoset-theme`. Fonts (Elms Sans) are self-hosted from `public/fonts/`.

### Standalone pages outside the locale tree

- `src/pages/404.astro` → `dist/client/404.html`: Cloudflare serves it with a real 404 status for any unmatched URL (the Worker's not-found handling fetches this prerendered page). One page covers both locales, so it renders `t.notFound` from both dictionaries. It uses `Layout`'s `errorPage` prop, which adds `noindex`, drops canonical/`og:url`/hreflang, and points the header's language links at `/en` and `/es`. It must never be precached or used as a service worker fallback.
- `src/pages/connect/index.astro`: digital business card / contact landing. English only by the owner's decision, to keep it light: its few strings live in the page, not in the dictionaries.
- `src/pages/finance/index.astro` + `src/scripts/finance.ts`: owner-only finance dashboard (pricing, invoices, tax summary, export). Fully client-side. State is stored in `localStorage`, with no backend.
