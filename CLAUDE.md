# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Conventions

- This repo uses **pnpm** only. Never use `npm` or `yarn`, and never create `package-lock.json` or `yarn.lock`.
- For UI, CSS and motion changes, load the installed `apple-design` skill (Apple HIG: interaction, spring motion, typography, reduced motion) and the `frontend-design` skill before writing code.

## Commands

- `pnpm dev` — Astro dev server (bound to all interfaces via `--host`)
- `pnpm build` — static build into `dist/`
- `pnpm preview` — serve `dist/` with `wrangler pages dev` (use this to exercise the server routes and Cloudflare env bindings)
- `pnpm check` — `astro check` (type checking of `.astro` and `.ts`); this is the only verification step, there is no test suite or linter

## Stack and deployment

Astro 5 + Tailwind v4 (via `@tailwindcss/vite`, no `tailwind.config`) + strict TypeScript, deployed to **Cloudflare Pages** through `@astrojs/cloudflare`. Import alias: `@/*` → `src/*`.

- `output: "static"`: every page is prerendered unless it opts out with `export const prerender = false`. Only `src/pages/api/connect.ts` and `src/pages/connect/contact.vcf.ts` are server-rendered.
- Image service is `compile`: `<Image />`/`<Picture />` from imported `src/assets/` files are optimized with sharp at build time into `dist/_astro/`, and nothing is resized at runtime. Never use `imageService: "cloudflare"`, because it bills for `/cdn-cgi/image` resizing. Import images as modules. Don't reference `src/assets` paths in strings or CSS `url()`. Identical source files are deduplicated by content hash, so two projects that share one hero file get the same URL.
- PWA via `@vite-pwa/astro` (configured in `astro.config.mjs`). Offline fallback is `/en/offline`; `/api/*` and `/connect/*.vcf` are excluded from SW navigation fallback. Update `navigateFallbackDenylist` when adding new server routes.
- `public/_redirects` and `public/_headers` are Cloudflare Pages config files.
- Astro sessions are disabled with `session: { driver: "null" }`. Without it, the Cloudflare adapter defaults to KV sessions and needs a `SESSION` KV binding. Replace the driver if sessions are ever needed.

### Environment variables

Server routes read env from the Cloudflare runtime (`locals.runtime.env`), falling back to `import.meta.env`. Locally they come from `.dev.vars` (gitignored); in production they are set in the Pages dashboard.
- `GOOGLE_SHEET_WEBHOOK_URL`: the contact form `POST /api/connect` forwards submissions to this webhook
- `VCARD_FN`, `VCARD_N`, `VCARD_ORG`, `VCARD_TEL`, `VCARD_EMAIL`, `VCARD_URL`: used by `GET /api/connect` and `/connect/contact.vcf`

## Architecture

### i18n routing

Locales are `en` and `es` (`src/i18n/config.ts`), with `prefixDefaultLocale: true`. All public pages live under `src/pages/[locale]/` and must export `getStaticPaths` (use `getLocalePaths()` from `src/i18n/utils.ts`, or `flatMap` over `locales` for nested dynamic routes). `src/pages/index.astro` is only a client-side redirect to `/en/`.

- UI strings: `src/i18n/languages/en.ts` is the **source of truth**. `TranslationSchema` is derived from it (`DeepStringify<typeof en>`), and `es.ts` must satisfy that shape. Add a key to `en.ts` first, then mirror it in `es.ts`.
- Use `useTranslations(locale)`, `localizePath(locale, path)` and `switchLocalePath(url, locale)` from `src/i18n/utils.ts`. Don't hand-build locale URLs.
- Root `/` → `/en/` is handled in two places that must agree: `public/_redirects` (Cloudflare and `pnpm preview`) and `src/pages/index.astro` (client-side fallback for `astro dev`).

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

- `src/pages/connect/index.astro`: digital business card / contact landing (not localized)
- `src/pages/finance/index.astro` + `src/scripts/finance.ts`: owner-only finance dashboard (pricing, invoices, tax summary, export). Fully client-side. State is stored in `localStorage`, with no backend.
