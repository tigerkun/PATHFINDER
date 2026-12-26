export type WeeklyPlanKind = 'learn' | 'explore' | 'review' | 'prepare';

export interface WeeklyPlanAction {
  id: string;
  kind: WeeklyPlanKind;
  title: string;
  reason: string;
  estimatedMinutes?: number;
  completed: boolean;
}

export interface WeeklyPlanLabels {
  week: string;
  progress: string;
  kinds: Record<WeeklyPlanKind, string>;
  reason: string;
  estimate: string;
  openAction: string;
  markComplete: string;
  markIncomplete: string;
  emptyTitle: string;
  emptyDescription: string;
}

export interface WeeklyPlanItemLabels {
  kind: string;
  reason: string;
  estimate: string;
  openAction: string;
  markComplete: string;
  markIncomplete: string;
}

export interface WeeklyPlanProps {
  weekLabel: string;
  actions: WeeklyPlanAction[];
  labels: WeeklyPlanLabels;
  onOpenAction: (id: string) => void;
  onToggleCompletion: (id: string) => void;
}
