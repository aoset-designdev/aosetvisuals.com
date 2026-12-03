import jco from "./jco";

export const caseStudies = {
  jco,
} as const;

export type CaseStudyKey = keyof typeof caseStudies;