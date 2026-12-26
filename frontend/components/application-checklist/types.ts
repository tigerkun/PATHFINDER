export type ChecklistItemStatus = 'pending' | 'done';

export interface ApplicationChecklistItem {
  id: string;
  label: string;
  status: ChecklistItemStatus;
}

export interface ApplicationChecklistLabels {
  title: string;
  subtitle: string;
  progress: string;
  complete: string;
  itemDone: string;
  itemPending: string;
  saved: string;
  applied: string;
  savedAppliedExplanation: string;
  applyExternally: string;
  confirmPrompt: string;
  confirm: string;
  cancel: string;
  empty: string;
  emptyDescription: string;
  close: string;
}

export interface ApplicationChecklistProps {
  items: ApplicationChecklistItem[];
  labels: ApplicationChecklistLabels;
  saved?: boolean;
  applied?: boolean;
  busy?: boolean;
  error?: string | null;
  onToggleItem: (id: string) => void;
  onApplyExternally: () => void;
  onClose?: () => void;
}
