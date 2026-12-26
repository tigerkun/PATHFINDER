import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApplicationChecklist } from '@/components/application-checklist/application-checklist';
import type {
  ApplicationChecklistItem,
  ApplicationChecklistLabels,
  ApplicationChecklistProps,
} from '@/components/application-checklist/types';

vi.mock('@/lib/i18n', () => ({
  useTranslations: () => ({ t: (key: string) => key, locale: 'en' }),
}));

const labels: ApplicationChecklistLabels = {
  title: 'Prepare your application',
  subtitle: 'Review the job, your resume, documents and the link before you apply.',
  progress: 'Progress',
  complete: 'All complete',
  itemDone: 'Done',
  itemPending: 'Pending',
  saved: 'Saved',
  applied: 'Applied',
  savedAppliedExplanation:
    'Saving keeps this job in your list so you can return later. Applied means you have submitted the application.',
  applyExternally: 'I applied externally',
  confirmPrompt: 'Mark this application as applied? This cannot be undone.',
  confirm: 'Confirm',
  cancel: 'Cancel',
  empty: 'No review items',
  emptyDescription: 'Add checklist items to review the application.',
  close: 'Close',
};

const items: ApplicationChecklistItem[] = [
  { id: 'jd', label: 'Review job description', status: 'pending' },
  { id: 'resume', label: 'Review resume fit', status: 'pending' },
  { id: 'docs', label: 'Gather required documents', status: 'pending' },
  { id: 'link', label: 'Open application link', status: 'pending' },
];

function Wrapper(
  props: Omit<ApplicationChecklistProps, 'onToggleItem'> & { items: ApplicationChecklistItem[] }
) {
  const [currentItems, setCurrentItems] = React.useState(props.items);
  const onToggleItem = React.useCallback((id: string) => {
    setCurrentItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: item.status === 'done' ? 'pending' : 'done' } : item
      )
    );
  }, []);
  return (
    <ApplicationChecklist
      items={currentItems}
      labels={props.labels}
      saved={props.saved}
      applied={props.applied}
      busy={props.busy}
      error={props.error}
      onToggleItem={onToggleItem}
      onApplyExternally={props.onApplyExternally}
      onClose={props.onClose}
    />
  );
}

function renderChecklist(
  overrides: Partial<{
    items: ApplicationChecklistItem[];
    saved: boolean;
    applied: boolean;
    busy: boolean;
    error: string | null;
  }> = {}
) {
  const onApplyExternally = vi.fn();
  const onClose = vi.fn();
  const utils = render(
    <Wrapper
      items={overrides.items ?? items}
      labels={labels}
      saved={overrides.saved ?? false}
      applied={overrides.applied ?? false}
      busy={overrides.busy ?? false}
      error={overrides.error ?? null}
      onApplyExternally={onApplyExternally}
      onClose={onClose}
    />
  );
  return { ...utils, onApplyExternally, onClose };
}

describe('ApplicationChecklist', () => {
  it('renders the title, subtitle and every checklist item', () => {
    renderChecklist();
    expect(screen.getByText(labels.title)).toBeInTheDocument();
    expect(screen.getByText(labels.subtitle)).toBeInTheDocument();
    items.forEach((item) => {
      expect(screen.getByRole('checkbox', { name: item.label })).toBeInTheDocument();
    });
  });

  it('shows the completion count as zero of total', () => {
    renderChecklist();
    expect(screen.getByText(`0 of ${items.length}`)).toBeInTheDocument();
  });

  it('toggles an item and updates the completion count', () => {
    renderChecklist();
    fireEvent.click(screen.getByRole('checkbox', { name: items[0].label }));
    expect(screen.getByText(`1 of ${items.length}`)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: items[0].label })).toBeChecked();
  });

  it('shows the complete label once every item is done', () => {
    renderChecklist();
    items.forEach((item) => {
      fireEvent.click(screen.getByRole('checkbox', { name: item.label }));
    });
    expect(screen.getByText(labels.complete)).toBeInTheDocument();
    expect(screen.queryByText(`0 of ${items.length}`)).toBeNull();
  });

  it('renders the saved versus applied explanation', () => {
    renderChecklist({ applied: true });
    expect(screen.getByText(labels.applied)).toBeInTheDocument();
    expect(screen.getByText(labels.savedAppliedExplanation)).toBeInTheDocument();
  });

  it('shows the saved state when not applied', () => {
    renderChecklist({ saved: true });
    expect(screen.getByText(labels.saved)).toBeInTheDocument();
  });

  it('opens an explicit confirmation for applying externally and calls the callback on confirm', () => {
    const { onApplyExternally } = renderChecklist();
    fireEvent.click(screen.getByRole('button', { name: labels.applyExternally }));
    expect(screen.getByText(labels.confirmPrompt)).toBeInTheDocument();
    expect(onApplyExternally).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: labels.confirm }));
    expect(onApplyExternally).toHaveBeenCalledTimes(1);
  });

  it('does not call the apply callback when confirmation is cancelled', () => {
    const { onApplyExternally } = renderChecklist();
    fireEvent.click(screen.getByRole('button', { name: labels.applyExternally }));
    fireEvent.click(screen.getByRole('button', { name: labels.cancel }));
    expect(onApplyExternally).not.toHaveBeenCalled();
    expect(screen.queryByText(labels.confirmPrompt)).toBeNull();
  });

  it('renders an empty state when there are no items', () => {
    renderChecklist({ items: [] });
    expect(screen.getByText(labels.empty)).toBeInTheDocument();
    expect(screen.queryByText(`0 of ${items.length}`)).toBeNull();
  });

  it('disables every control while busy', () => {
    renderChecklist({ busy: true });
    items.forEach((item) => {
      expect(screen.getByRole('checkbox', { name: item.label })).toBeDisabled();
    });
    expect(screen.getByRole('button', { name: labels.applyExternally })).toBeDisabled();
  });

  it('renders a parent error in an alert', () => {
    renderChecklist({ error: 'Could not load the application.' });
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load the application.');
  });

  it('exposes keyboard-accessible controls with button type button', () => {
    renderChecklist();
    expect(screen.getByRole('checkbox', { name: items[0].label })).toHaveAttribute(
      'type',
      'checkbox'
    );
    expect(screen.getByRole('button', { name: labels.applyExternally })).toHaveAttribute(
      'type',
      'button'
    );
  });
});
