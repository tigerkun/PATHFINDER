import type { CompanyResearchResult } from '@/lib/api/company-research';

export type CompanyEvidenceGroup = 'openings' | 'pay' | 'workplace' | 'other';

export const COMPANY_EVIDENCE_GROUPS: CompanyEvidenceGroup[] = [
  'openings',
  'pay',
  'workplace',
  'other',
];

export interface CompanyEvidenceGroupLabels {
  heading: string;
  empty: string;
  openSource: string;
}

export interface CompanyEvidenceFilterLabels {
  all: string;
  openings: string;
  pay: string;
  workplace: string;
  other: string;
}

export interface CompanyEvidenceLabels {
  explanation: string;
  sourcePublished: (date: string) => string;
  sourceDateUnknown: string;
  filter: CompanyEvidenceFilterLabels;
  groups: Record<CompanyEvidenceGroup, CompanyEvidenceGroupLabels>;
}

export interface CompanyEvidenceProps {
  locale: string;
  groups: Record<CompanyEvidenceGroup, CompanyResearchResult[]>;
  labels: CompanyEvidenceLabels;
  activeGroup: CompanyEvidenceGroup | null;
  onGroupFilter: (group: CompanyEvidenceGroup | null) => void;
}

export type { CompanyResearchResult };
