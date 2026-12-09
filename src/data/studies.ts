// src/data/studies.ts
//
// Registry of the Work section's entries. Copy lives in the dictionaries under
// `t.studies.items[key]`, so adding a study means: a key here, then the
// same key in en.ts and es.ts.
//
// `kind` sets the label: 'study' = self-initiated ("Studio study"),
// 'commission' = client work, listed only with the client's written
// permission ("Commission"). While an entry is `in-production` it is listed
// without a link. When the first one is published, add a page at
// src/pages/[locale]/work/[slug].astro that builds only `published` entries.

import type { SectorKey } from './sectors';

export type StudyKey = 'helmSalon' | 'stoneMillwork' | 'cabinHangar';

export type StudyStatus = 'in-production' | 'published';

export type StudyKind = 'study' | 'commission';

export interface Study {
  key: StudyKey;
  slug: string;
  sector: SectorKey;
  kind: StudyKind;
  status: StudyStatus;
}

export const studies: readonly Study[] = [
  {
    key: 'helmSalon',
    slug: 'helm-salon-refit',
    sector: 'marine',
    kind: 'study',
    status: 'in-production',
  },
  {
    key: 'stoneMillwork',
    slug: 'stone-millwork-material',
    sector: 'architecture',
    kind: 'study',
    status: 'in-production',
  },
  {
    key: 'cabinHangar',
    slug: 'cabin-hangar-dossier',
    sector: 'aviation',
    kind: 'study',
    status: 'in-production',
  },
];

export function studyForSector(sector: SectorKey): Study | undefined {
  return studies.find((study) => study.sector === sector);
}
