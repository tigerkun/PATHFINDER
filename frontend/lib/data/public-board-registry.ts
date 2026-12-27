import type { SearchFormValues } from '@/components/opportunities/types';

type BoardProvider = 'greenhouse' | 'lever' | 'ashby';
export interface ReviewedBoard {
  name: string;
  provider: BoardProvider;
  token: string;
  reference: string;
  reviewedOn: string;
}

export function findReviewedCompany(name: string): ReviewedBoard | undefined {
  const normalized = name.trim().toLowerCase();
  return REVIEWED_PUBLIC_BOARDS.find((board) => board.name.toLowerCase() === normalized);
}

export function reviewedBoardFromLink(value: string | null): ReviewedBoard | undefined {
  if (!value) return undefined;
  return REVIEWED_PUBLIC_BOARDS.find((board) => `${board.provider}:${board.token}` === value);
}

export function reviewedBoardHref(board: ReviewedBoard): string {
  return '/opportunities?companyBoard=' + encodeURIComponent(`${board.provider}:${board.token}`);
}

// Public board identifiers checked against the linked public sources.
export const REVIEWED_PUBLIC_BOARDS: ReviewedBoard[] = [
  {
    name: 'Canonical',
    provider: 'greenhouse',
    token: 'canonical',
    reference: 'https://job-boards.greenhouse.io/canonical/jobs',
    reviewedOn: '2026-12-26',
  },
  {
    name: 'Linear',
    provider: 'ashby',
    token: 'linear',
    reference: 'https://api.ashbyhq.com/posting-api/job-board/linear',
    reviewedOn: '2026-12-26',
  },
  {
    name: 'Ramp',
    provider: 'ashby',
    token: 'ramp',
    reference: 'https://api.ashbyhq.com/posting-api/job-board/ramp',
    reviewedOn: '2026-12-26',
  },
];

export function addReviewedBoard(
  values: SearchFormValues,
  board: ReviewedBoard
): SearchFormValues | null {
  const field = {
    greenhouse: 'greenhouseTokens',
    lever: 'leverSites',
    ashby: 'ashbyBoards',
  } as const;
  const key = field[board.provider];
  const tokens = values[key]
    .split(/[\n,]+/)
    .map((token) => token.trim())
    .filter(Boolean);
  if (tokens.some((token) => token.toLowerCase() === board.token.toLowerCase())) return values;
  if (tokens.length >= 5) return null;
  return { ...values, [key]: [...tokens, board.token].join(', ') };
}
