import { describe, expect, it } from 'vitest';
import { trackerNextAction } from '@/lib/utils/tracker-next-action';

describe('tracker next actions', () => {
  it('links interview preparation to the associated resume', () => {
    expect(trackerNextAction('interview', 'resume/1')).toEqual({
      kind: 'interview',
      href: '/builder?id=resume%2F1&tab=interview-prep',
    });
  });

  it('offers a readiness review after a rejection without guessing missing skills', () => {
    expect(trackerNextAction('rejected', 'resume-1')).toEqual({
      kind: 'readiness',
      href: '/readiness',
    });
  });

  it('keeps the application context when reviewing a rejected role', () => {
    expect(trackerNextAction('rejected', 'resume-1', 'application-1')).toEqual({
      kind: 'readiness',
      href: '/readiness?application=application-1',
    });
  });

  it('keeps saved and accepted actions distinct', () => {
    expect(trackerNextAction('saved', 'resume-1').kind).toBe('resume');
    expect(trackerNextAction('accepted', 'resume-1')).toEqual({
      kind: 'learn',
      href: '/roadmaps',
    });
  });
});
