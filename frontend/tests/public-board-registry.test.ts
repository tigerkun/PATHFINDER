import { describe, expect, it } from 'vitest';
import {
  addReviewedBoard,
  findReviewedCompany,
  reviewedBoardFromLink,
  reviewedBoardHref,
  REVIEWED_PUBLIC_BOARDS,
} from '@/lib/data/public-board-registry';

describe('reviewed public boards', () => {
  it('round-trips an exact reviewed employer through the openings link', () => {
    const board = findReviewedCompany('  LiNeAr  ');
    expect(board?.token).toBe('linear');
    const link = new URL(reviewedBoardHref(board!), 'http://localhost');
    expect(reviewedBoardFromLink(link.searchParams.get('companyBoard'))).toEqual(board);
  });

  it('does not guess employer identities or accept unregistered boards', () => {
    expect(findReviewedCompany('Linear Engineering')).toBeUndefined();
    expect(reviewedBoardFromLink('ashby:unknown')).toBeUndefined();
    expect(reviewedBoardFromLink(null)).toBeUndefined();
  });
  it('adds a verified board once without replacing manual entries', () => {
    const board = REVIEWED_PUBLIC_BOARDS.find((entry) => entry.token === 'linear')!;
    const values = {
      greenhouseTokens: 'acme',
      leverSites: '',
      ashbyBoards: 'ramp',
      query: '',
      location: '',
    };
    const updated = addReviewedBoard(values, board);
    expect(updated).toEqual({ ...values, ashbyBoards: 'ramp, linear' });
    expect(addReviewedBoard(updated!, board)).toEqual(updated);
  });

  it('does not exceed the per-provider board limit', () => {
    const board = REVIEWED_PUBLIC_BOARDS.find((entry) => entry.token === 'linear')!;
    const values = {
      greenhouseTokens: '',
      leverSites: '',
      ashbyBoards: 'a,b,c,d,e',
      query: '',
      location: '',
    };
    expect(addReviewedBoard(values, board)).toBeNull();
  });
});
