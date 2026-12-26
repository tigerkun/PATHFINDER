import type { OpportunityListing } from '@/lib/api/opportunities';

export interface JobPreparationLabels {
  reviewSection: string;
  source: string;
  board: string;
  location: string;
  listingLink: string;
  boardNotVerified: string;
  description: string;
  descriptionNote: string;
  continue: string;
  close: string;
  validation: string;
}

export interface JobPreparationProps {
  job: OpportunityListing;
  description: string;
  labels: JobPreparationLabels;
  busy?: boolean;
  error?: string | null;
  onDescriptionChange: (value: string) => void;
  onContinue: (job: OpportunityListing, description: string) => void;
  onClose: () => void;
}

export type { OpportunityListing };
