import { apiFetch } from './client';

export interface PublicProject {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  pushed_at: string | null;
  languages?: Record<string, number>;
  stars?: number;
  size_kb?: number;
  structure?: Record<string, boolean> | null;
}

export interface PublicProjectsResponse {
  username: string;
  projects: PublicProject[];
}

export class ProjectLookupError extends Error {
  constructor(public readonly kind: 'missing' | 'limited' | 'unavailable') {
    super(kind);
  }
}

export async function lookupPublicProjects(username: string): Promise<PublicProjectsResponse> {
  const response = await apiFetch(
    '/project-evidence/github/' + encodeURIComponent(username),
    undefined,
    15000
  );
  if (!response.ok) {
    throw new ProjectLookupError(
      response.status === 404 ? 'missing' : response.status === 429 ? 'limited' : 'unavailable'
    );
  }
  return response.json();
}
