import { apiPost } from './client';

export interface CompanyResearchRequest {
  company: string;
  role_or_topic?: string;
  location?: string;
}

export interface CompanyResearchResult {
  title: string;
  url: string;
  snippet: string;
  source_domain: string;
  published_at?: string | null;
}

export interface CompanyResearchResponse {
  company: string;
  query: string;
  results: CompanyResearchResult[];
  groups: Record<'openings' | 'pay' | 'workplace' | 'other', CompanyResearchResult[]>;
  provider: 'firecrawl';
  checked_at: string;
  limitations: string[];
}

export async function researchCompany(
  request: CompanyResearchRequest
): Promise<CompanyResearchResponse> {
  const response = await apiPost('/companies/research', request);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      typeof body.error?.message === 'string'
        ? body.error.message
        : `Company research failed (status ${response.status}).`;
    throw new Error(message);
  }
  return response.json();
}
