export type WorkspaceOnboardingStepStatus = 'pending' | 'current' | 'done';

export interface WorkspaceOnboardingStep {
  id: string;
  label: string;
  status: WorkspaceOnboardingStepStatus;
  href: string;
}

export interface WorkspaceOnboardingLabels {
  title: string;
  subtitle: string;
  done: string;
  current: string;
  pending: string;
  completed: string;
  dismiss: string;
  empty: string;
  emptyDescription: string;
}

export interface WorkspaceOnboardingProps {
  steps: WorkspaceOnboardingStep[];
  labels: WorkspaceOnboardingLabels;
  dismissLabel?: string;
  onDismiss: () => void;
}
