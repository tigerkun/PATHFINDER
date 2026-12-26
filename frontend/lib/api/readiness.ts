import { apiPost } from './client';

export interface ReadinessRequest {
  role: string;
  requirements: string[];
  evidence: { skill: string; description: string }[];
}

export interface ReadinessResponse {
  role: string;
  rubric_version: string;
  matched: { requirement: string; evidence: string[] }[];
  missing: string[];
  matched_count: number;
  requirement_count: number;
}

export async function reviewReadiness(payload: ReadinessRequest): Promise<ReadinessResponse> {
  const response = await apiPost('/readiness/review', payload);
  if (!response.ok) {
    throw new Error('Readiness review failed');
  }
  return response.json();
}
