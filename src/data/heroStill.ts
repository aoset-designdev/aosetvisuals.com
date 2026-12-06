// src/data/heroStill.ts
//
// Optional full-width still under the hero statement. `null` renders the
// hero as type only. To add one: put the file in src/assets/hero/, import
// it here and fill in the alt text for both locales. Use a landscape
// image at least 2400px wide; it is cropped to 21:9 on desktop, 3:2 on
// tablets and 4:5 on phones, so keep the subject near the centre.
//
// A stock photo must never be presented as AOSET work: no study label or
// caption on it. Replace it with an AOSET still as soon as one exists.
//
// Example:
//   import still from '@/assets/hero/still.webp';
//   export const heroStill: HeroStill | null = {
//     src: still,
//     alt: { en: '…', es: '…' },
//   };

import type { ImageMetadata } from 'astro';
import type { Locale } from '@/i18n/config';

export interface HeroStill {
  src: ImageMetadata;
  alt: Record<Locale, string>;
}

export const heroStill: HeroStill | null = null;
