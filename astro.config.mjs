// astro.config.mjs
import { defineConfig, sessionDrivers } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import cloudflare from "@astrojs/cloudflare";

/**
 * @vite-pwa/astro 2.0.5 writes into `build.client` (dist/client) only when
 * `output === "server"`. With the Cloudflare adapter, Astro 7 builds
 * `output: "static"` into dist/client + dist/server anyway, so the plugin
 * would emit sw.js into dist/ (never served) and glob precache entries from
 * dist/server. Hand the plugin alone a config copy that reports "server" so it
 * targets dist/client. Astro's own build is unaffected.
 * Remove once the plugin resolves the client dir for static + adapter builds.
 */
function AstroPWA(options) {
  const integration = AstroPWAIntegration(options);
  const setup = integration.hooks["astro:config:setup"];
  integration.hooks["astro:config:setup"] = (params) =>
    setup({ ...params, config: { ...params.config, output: "server" } });
  return integration;
}

export default defineConfig({
  // Absolute URLs for canonical, hreflang, Open Graph, JSON-LD and the sitemap
  site: "https://aosetvisuals.com",

  // 'static' keeps marketing pages fast SSG files; server routes use `export const prerender = false`
  output: "static",

  // The site doesn't use Astro sessions. Setting a driver stops the Cloudflare
  // adapter from defaulting to KV, which would require a `SESSION` KV binding.
  // lruCache is in-memory and needs no binding (Astro 7 has no null driver).
  session: {
    driver: sessionDrivers.lruCache(),
  },

  adapter: cloudflare({
    // Build-time sharp optimization into dist/_astro; no paid runtime Image Resizing
    imageService: "compile",
  }),

  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: true,
    },
  },

  vite: {
    plugins: [tailwindcss()],
    ssr: {
      // Prevents Node built-in module warnings during Cloudflare build
      external: ["node:path", "node:fs/promises", "node:crypto", "node:url"],
    },
  },

  integrations: [
    AstroPWA({
      registerType: "autoUpdate",
      // Install icons (~66 KB) are fetched by the browser when installing;
      // they don't need to be in the offline precache.
      includeManifestIcons: false,
      manifest: {
        name: "AOSET",
        short_name: "AOSET",
        description:
          "Elevating aesthetics across physical and digital environments.",
        theme_color: "#0a1128",
        background_color: "#0a1128",
        display: "standalone",
        // Updated start_url to match prefixed locale default (/en/)
        start_url: "/en/",
        icons: [
          { src: "/icons/pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icons/pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      generateSW: {
        // Lightweight precache: only what the offline pages need (~200 KB).
        // HTML is never precached, so deploys show up immediately. Images, JS
        // and the latin-ext fonts are cached at runtime, only when used.
        globPatterns: [
          "_astro/*.css",
          "fonts/elms-sans-latin-wght-*.woff2", // latin covers EN + ES (á é ñ ¿ ¡)
          "icons/favicon.{svg,ico}",
          "icons/apple-touch-icon.png",
          "en/offline/index.html",
          "es/offline/index.html",
        ],

        // Update lifecycle, explicit so it never depends on plugin defaults:
        // a new sw.js activates at once (skipWaiting), takes over open tabs
        // (clientsClaim) and deletes precaches left by older Workbox
        // versions (cleanupOutdatedCaches). Returning visitors can't keep
        // running an old worker after a deploy.
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,

        // No app-shell fallback: navigations go to the network (below), so a
        // mistyped URL gets the real 404 instead of the offline page.
        navigateFallback: null,

        // urlPattern functions are serialized into sw.js: keep them
        // self-contained. `/` (instant 302 from public/_redirects), /api/* and
        // .vcf downloads are left to the browser.
        runtimeCaching: [
          // Pages: NetworkFirst = fresh HTML when online, last-seen copy when
          // offline, and the localized offline page only on a network error
          // (never on an HTTP 404 response).
          {
            urlPattern: ({ request, url }) =>
              request.mode === "navigate" && url.pathname.startsWith("/es/"),
            handler: "NetworkFirst",
            options: {
              cacheName: "pages-es",
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 },
              precacheFallback: { fallbackURL: "/es/offline" },
            },
          },
          {
            urlPattern: ({ request, url }) =>
              request.mode === "navigate" &&
              url.pathname !== "/" &&
              !url.pathname.startsWith("/api/") &&
              !url.pathname.endsWith(".vcf"),
            handler: "NetworkFirst",
            options: {
              cacheName: "pages-en",
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 },
              precacheFallback: { fallbackURL: "/en/offline" },
            },
          },
          // Build-hashed images: immutable, so cache on first view.
          {
            urlPattern: /\/_astro\/.+\.(?:webp|avif|png|jpe?g)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "astro-images",
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          // Build-hashed JS/CSS (e.g. the /finance bundle): immutable.
          {
            urlPattern: /\/_astro\/.+\.(?:js|css)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "astro-code",
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          // Self-hosted fonts not precached (latin-ext subsets).
          {
            urlPattern: /\/fonts\/.+\.woff2$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "fonts",
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          // Other images from public/ (icons, og images): unhashed, so revalidate.
          {
            urlPattern: /\.(?:png|jpe?g|svg|gif|webp|avif|ico)$/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "images",
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
});
