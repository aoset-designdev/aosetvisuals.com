// src/data/sectors.ts
//
// The five sectors, in display order. Copy lives in the dictionaries under
// `t.sectors.items[key]`. `id` is the anchor on /[locale]/sectors.
// `formValue` is what the contact form sends to the Google Sheet, kept in
// English so the sheet stays consistent whichever locale the form is in.

export type SectorKey =
  | 'marine'
  | 'architecture'
  | 'commercial'
  | 'aviation'
  | 'restoration';

export interface Sector {
  key: SectorKey;
  id: string;
  formValue: string;
}

export const sectors: readonly Sector[] = [
  { key: 'marine', id: 'marine', formValue: 'Marine, superyachts and boatyards' },
  { key: 'architecture', id: 'architecture', formValue: 'Architecture, fabrication and trades' },
  { key: 'commercial', id: 'commercial', formValue: 'Commercial real estate, industrial and venues' },
  { key: 'aviation', id: 'aviation', formValue: 'Private aviation, FBOs and hangars' },
  { key: 'restoration', id: 'restoration', formValue: 'Restoration, insurance and fine art' },
];

/** Value sent when the visitor picks "Other". */
export const SECTOR_OTHER_VALUE = 'Other';
