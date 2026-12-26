import type { ApplicationStatus } from '@/lib/api/tracker';

export interface TrackerNextAction {
  kind: 'resume' | 'interview' | 'readiness' | 'learn';
  href: string;
}

export function applicationReadinessHref(applicationId: string): string {
  return '/readiness?application=' + encodeURIComponent(applicationId);
}

export function trackerNextAction(
  status: ApplicationStatus,
  resumeId: string,
  applicationId?: string
): TrackerNextAction {
  switch (status) {
    case 'saved':
      return { kind: 'resume', href: '/resumes/' + encodeURIComponent(resumeId) };
    case 'applied':
    case 'response':
    case 'interview':
      return {
        kind: 'interview',
        href: '/builder?id=' + encodeURIComponent(resumeId) + '&tab=interview-prep',
      };
    case 'no_response':
    case 'rejected':
      return {
        kind: 'readiness',
        href: applicationId ? applicationReadinessHref(applicationId) : '/readiness',
      };
    case 'accepted':
      return { kind: 'learn', href: '/roadmaps' };
  }
}
