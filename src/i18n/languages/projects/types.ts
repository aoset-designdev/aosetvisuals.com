export interface CaseStudyMeta {
  title: string;
  description: string;
}

export interface CaseStudyHero {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface CaseStudyTextSection {
  title: string;
  body: readonly string[];
}

export interface CaseStudyFeature {
  title: string;
  description: string;
}

export interface CaseStudyFeatureSection {
  title: string;
  intro?: string;
  items: readonly CaseStudyFeature[];
}

export interface CaseStudyStatementSection {
  title: string;
  statement?: string;
  body: readonly string[];
}

export interface CaseStudyProjectInfo {
  location: string;
  industry: string;
  status: string;
}

export interface ProjectCaseStudy {
  meta: CaseStudyMeta;
  hero: CaseStudyHero;
  overview: CaseStudyTextSection;

  challenge?: CaseStudyTextSection;
  direction?: CaseStudyStatementSection;
  identity?: CaseStudyFeatureSection;
  physical?: CaseStudyFeatureSection;
  digital?: CaseStudyFeatureSection;
  system?: CaseStudyTextSection;

  services: readonly string[];
  projectInfo: CaseStudyProjectInfo;
  context?: CaseStudyTextSection;
  
}