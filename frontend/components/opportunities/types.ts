import type {
  OpportunityListing,
  OpportunitySearchRequest,
  OpportunitySourceStatus,
  OpportunitySearchResponse,
} from '@/lib/api/opportunities';
import type { ReactNode } from 'react';

export type OpportunityProvider = OpportunityListing['provider'];

export interface SearchFormLabels {
  greenhouse: { label: string; hint: string };
  lever: { label: string; hint: string };
  ashby: { label: string; hint: string };
  keywords: { label: string; placeholder: string };
  location: { label: string; placeholder: string };
  searchButton: string;
  searching: string;
  formError: string;
}

export interface SearchFormValues {
  greenhouseTokens: string;
  leverSites: string;
  ashbyBoards: string;
  query: string;
  location: string;
}

export interface SearchFormErrors {
  form?: string;
  greenhouse?: string;
  lever?: string;
  ashby?: string;
  keywords?: string;
  location?: string;
}

export interface OpportunitySearchFormProps {
  labels: SearchFormLabels;
  values: SearchFormValues;
  errors?: SearchFormErrors;
  disabled?: boolean;
  onChangeGreenhouseTokens: (value: string) => void;
  onChangeLeverSites: (value: string) => void;
  onChangeAshbyBoards: (value: string) => void;
  onChangeKeywords: (value: string) => void;
  onChangeLocation: (value: string) => void;
  onSearch: (request: OpportunitySearchRequest) => void;
}

export interface OpportunityCardLabels {
  providers: Record<'greenhouse' | 'lever' | 'ashby', string> &
    Partial<Record<'adzuna' | 'jooble', string>>;
  sourceUpdated: string;
  sourcePosted?: string;
  olderListing?: string;
  salary: string;
  openListing: string;
}

export interface OpportunityCardProps {
  job: OpportunityListing;
  locale: string;
  labels: OpportunityCardLabels;
  action?: ReactNode;
}

export interface OpportunityResultsLabels {
  sources: string;
  updated: string;
  partialFailure: string;
  allSourcesFailed: string;
  sourceUnavailable: string;
  emptyTitle: string;
  emptyDescription: string;
  searching: string;
  duplicates?: string;
  sourceErrors?: Partial<Record<string, string>>;
}

export interface OpportunityResultsProps {
  result: OpportunitySearchResponse | null;
  error: string | null;
  isSearching: boolean;
  locale: string;
  labels: OpportunityResultsLabels;
  cardLabels: OpportunityCardLabels;
  renderJobAction?: (job: OpportunityListing) => ReactNode;
}

export type {
  OpportunityListing,
  OpportunitySearchRequest,
  OpportunitySourceStatus,
  OpportunitySearchResponse,
};
