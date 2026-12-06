# AOSET Site

Portfolio site for AOSET Visuals. Built with Astro 7, Tailwind v4, TypeScript, i18n and a PWA, and deployed on Cloudflare Workers (Static Assets, Free plan).

## Stack
- **Astro 7**: static output on a Cloudflare Worker with Static Assets through `@astrojs/cloudflare` (config in `wrangler.jsonc`). Prerendered pages are served as static files. Two routes run in the Worker (`/api/connect` and `/connect/contact.vcf`).
- **Tailwind v4**: uses design tokens from CSS custom properties, defined in `src/styles/global.css`.
- **TypeScript**: strict mode. Import alias `@/*` → `src/*`.
- **i18n**: English (`en`, the default) and Spanish (`es`). Pages live under `src/pages/[locale]/`.
- **Dark mode**: a `[data-theme]` attribute on `<html>`, saved in `localStorage`.
- **PWA**: `@vite-pwa/astro` v2, with a service worker (production builds only), an offline page and a manifest.
- **Contact**: the form posts to `/api/connect`, which forwards the submission to a Google Sheets webhook.

## Setup

This repo uses **pnpm** only. Do not use npm or yarn. The version is pinned in `package.json` (`packageManager`), and `.npmrc` sets the isolated `node_modules` layout so local installs match the Cloudflare build.

```bash
pnpm install
# Create .dev.vars (gitignored) with the variables below
pnpm dev
```

### Environment variables

The server routes read these with `import { env } from "cloudflare:workers"`. Locally they come from `.dev.vars`. In production, set them on the Worker in the Cloudflare dashboard: Settings → Variables and Secrets. Add `GOOGLE_SHEET_WEBHOOK_URL` as a Secret and the `VCARD_*` values as Text.

```ini
GOOGLE_SHEET_WEBHOOK_URL=   # contact form submissions
VCARD_FN=
VCARD_N=
VCARD_ORG=
VCARD_TEL=
VCARD_EMAIL=
VCARD_URL=
```

## Scripts

| Command        | Description                                           |
| -------------- | ----------------------------------------------------- |
| `pnpm dev`     | Run the dev server (bound to all interfaces)          |
| `pnpm build`   | Build into `dist/client` (static files) and `dist/server` |
| `pnpm preview` | Preview the build on the Cloudflare runtime (server routes, `_redirects` and the service worker work here) |
| `pnpm run deploy` | Build and deploy with `wrangler deploy` (manual alternative to Workers Builds) |
| `pnpm check`   | Type-check with `astro check`                         |

## Images

The Cloudflare adapter uses the `compile` image service. Images imported from `src/assets/` and rendered with `<Image />`/`<Picture />` are optimized with sharp at build time into `dist/client/_astro/`. Nothing is resized at runtime, so there are no Cloudflare image charges. The optional hero still is set in `src/data/heroStill.ts`.

## i18n

UI strings live in `src/i18n/languages/en.ts`. This file is the source of truth, and its shape defines the type for the other locales. Mirror every key in `es.ts`. Study and sector copy also lives there (`t.studies`, `t.sectors`); the registries are `src/data/studies.ts` and `src/data/sectors.ts`.

Requests to `/` redirect to `/en/`. Cloudflare does this with a 302 from `public/_redirects`.

## Dark mode
The toggle sets `data-theme` on `document.documentElement` and saves the choice to `localStorage` under the key `aoset-theme`.

## Deploy

Push to GitHub. Workers Builds runs `pnpm build` and then `npx wrangler deploy`. The Worker name in the dashboard must match `name` in `wrangler.jsonc` (`aoset-site`).
