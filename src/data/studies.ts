// src/data/studies.ts
//
// Registry of studio studies. Copy lives in the dictionaries under
// `t.studies.items[key]`, so adding a study means: a key here, then the
// same key in en.ts and es.ts.
//
// Every study is self-initiated and labeled "Studio study" on the site.
// While a study is `in-production` it is listed without a link. When the
// first one is published, add a study page at src/pages/[locale]/work/[slug].astro
// that builds only `published` entries.

import type { SectorKey } from './sectors';

export type StudyKey = 'helmSalon' | 'stoneMillwork' | 'cabinHangar';

export type StudyStatus = 'in-production' | 'published';

export interface Study {
  key: StudyKey;
  slug: string;
  sector: SectorKey;
  status: StudyStatus;
}

export const studies: readonly Study[] = [
  {
    key: 'helmSalon',
    slug: 'helm-salon-refit',
    sector: 'marine',
    status: 'in-production',
  },
  {
    key: 'stoneMillwork',
    slug: 'stone-millwork-material',
    sector: 'architecture',
    status: 'in-production',
  },
  {
    key: 'cabinHangar',
    slug: 'cabin-hangar-dossier',
    sector: 'aviation',
    status: 'in-production',
  },
];

export function studyForSector(sector: SectorKey): Study | undefined {
  return studies.find((study) => study.sector === sector);
}
