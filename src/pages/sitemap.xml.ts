// src/pages/sitemap.xml.ts
//
// Prerendered at build time into dist/client/sitemap.xml, so it's served as a
// static asset (no Worker request). Lists every indexable page in both
// locales, each with its hreflang alternates. /connect, /finance and the 404
// page are left out on purpose (noindex). Published studies are added
// automatically once their pages exist (see src/data/studies.ts).
import type { APIRoute } from 'astro';
import { locales } from '@/i18n/config';
import { localizePath } from '@/i18n/utils';
import { studies } from '@/data/studies';

export const prerender = true;

const PAGES = [
  '/',
  '/work',
  '/sectors',
  '/contact',
  ...studies.filter((s) => s.status === 'published').map((s) => `/work/${s.slug}`),
];

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://aosetvisuals.com');
  const abs = (path: string) => new URL(path, origin).href;

  const urls = PAGES.flatMap((page) =>
    locales.map((locale) => {
      const alternates = [
        ...locales.map(
          (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(localizePath(l, page))}"/>`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(localizePath('en', page))}"/>`,
      ];
      return [`  <url>`, `    <loc>${abs(localizePath(locale, page))}</loc>`, ...alternates, `  </url>`].join('\n');
    }),
  );

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
