import { apiPost } from './client';

export interface OpportunitySearchRequest {
  board_tokens?: string[];
  lever_sites?: string[];
  ashby_boards?: string[];
  query?: string;
  location?: string;
  per_board_limit?: number;
  market_provider?: 'adzuna' | 'jooble' | 'auto';
}

export type ListingProvider = 'greenhouse' | 'lever' | 'ashby' | 'adzuna' | 'jooble';

export interface OpportunityListing {
  opportunity_id: string;
  provider: ListingProvider;
  board_token: string;
  title: string;
  location: string | null;
  departments: string[];
  source_updated_at: string | null;
  source_posted_at?: string | null;
  source_url: string;
  description_excerpt: string;
  compensation_summary: string | null;
  company_name?: string | null;
}

export interface OpportunitySourceContext {
  provider: OpportunityListing['provider'];
  board_token: string;
  source_url: string;
  title: string;
}

export interface OpportunitySourceStatus {
  provider: ListingProvider;
  board_token: string;
  status: 'success' | 'error';
  result_count: number;
  error_code: string | null;
}

export interface OpportunitySearchResponse {
  jobs: OpportunityListing[];
  sources: OpportunitySourceStatus[];
  checked_at: string;
  duplicates_removed?: number;
}

export async function searchOpportunities(
  request: OpportunitySearchRequest
): Promise<OpportunitySearchResponse> {
  const response = await apiPost('/opportunities/search', request);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      typeof body.detail === 'string'
        ? body.detail
        : typeof body.error?.message === 'string'
          ? body.error.message
          : `Job search failed (status ${response.status}).`;
    throw new Error(message);
  }
  return response.json();
}
