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

### Projects / work portfolio

Project data is split across three layers:

1. `src/data/projects.ts` holds the registry: `slug`, `projectKey`, hero image, `status` (`published`/`draft`), `order`, `featured`, `homeSlot` (placement on the home hero grid), and optional label/subtitle overrides. Only `published` projects get pages.
2. `src/data/projectPresentation.ts`: `getProjectPresentation(locale, project)` maps a `projectKey` to card copy pulled from `t.hero.projects.<key>` in the main dictionaries. It is an explicit `switch`, so a new `ProjectKey` needs a new case here and new keys in `en.ts`/`es.ts`.
3. `src/i18n/languages/projects/` holds long-form case study content, one folder per project (`<key>/en.ts`, `<key>/es.ts`, `<key>/index.ts`), typed by `ProjectCaseStudy` in `types.ts` and registered in `projects/index.ts` (`caseStudies`). This layer is optional. `src/pages/[locale]/work/[slug].astro` falls back to the presentation copy when a project has no case study. (`seabiza` exists but is commented out of the registry.)

Case study images are currently imported directly at the top of `[slug].astro` (JCO-specific).

### Styling and theming

`src/styles/global.css` is a reusable "blueprint". Per-project values (brand primitives, font, semantic light/dark tokens) live in **§1 PROJECT CONFIG**; the sections below it are framework code that reads from §1. Components use the semantic Tailwind tokens (`bg-surface`, `bg-surface-elevated`, `text-text`, `text-text-muted`, `border-border`, `text-accent`, `text-signature`, `brand-*`) and do not use raw hex values.

Dark mode is a custom variant keyed on `[data-theme="dark"]` on `<html>`, set by an inline script in `src/layouts/Layout.astro` and persisted in `localStorage` under `aoset-theme`. Fonts (Elms Sans) are self-hosted from `public/fonts/`.

### Standalone pages outside the locale tree

- `src/pages/404.astro` → `dist/client/404.html`: Cloudflare serves it with a real 404 status for any unmatched URL (the Worker's not-found handling fetches this prerendered page). One page covers both locales, so it renders `t.notFound` from both dictionaries. It uses `Layout`'s `errorPage` prop, which adds `noindex`, drops canonical/`og:url`/hreflang, and points the header's language links at `/en` and `/es`. It must never be precached or used as a service worker fallback.
- `src/pages/connect/index.astro`: digital business card / contact landing (not localized)
- `src/pages/finance/index.astro` + `src/scripts/finance.ts`: owner-only finance dashboard (pricing, invoices, tax summary, export). Fully client-side. State is stored in `localStorage`, with no backend.
