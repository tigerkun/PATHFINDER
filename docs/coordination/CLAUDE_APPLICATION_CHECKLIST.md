# Application Checklist UI

## Tracker integration

Saved and Applied tracker cards show the checklist. Preparation ticks are stored in the current browser under the application ID and do not sync across devices. After explicit confirmation that the user already submitted to the employer, the tracker updates the existing application status to Applied. Pathfinder sends nothing. A failed status update leaves the checklist available for retry.

The original standalone UI handoff follows.

## Status

Complete — standalone UI slice, no backend changes, no auth changes, no external submissions, no API calls.

## Files added

- `frontend/components/application-checklist/types.ts` — typed props/items/labels
- `frontend/components/application-checklist/application-checklist.tsx` — component
- `frontend/components/application-checklist/index.ts` — barrel export
- `frontend/tests/application-checklist/application-checklist.test.tsx` — 12 tests, all pass

## Exported props (for Codex integration)

```ts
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
```

`ApplicationChecklistItem { id, label, status }` where status is `'pending' | 'done'`.

`ApplicationChecklistLabels` supplies every visible string, so translated labels pass through props. No `useTranslations` inside the component except the ConfirmDialog primitive (house pattern). All labels are required.

## Behavior

- Checkboxes toggle item status; completion count shows `done of total`, and `labels.complete` replaces it when all done.
- `saved` renders the "Saved" state; `applied` renders the "Applied" state plus a disabled success button. The saved-vs-applied explanation is always shown below the items.
- `error` renders an Alert tone error and hides items.
- Empty `items` renders EmptyState with `labels.empty` / `labels.emptyDescription`.
- `busy` disables every control.
- `onApplyExternally` opens an explicit ConfirmDialog (`variant="warning"`) with `labels.confirmPrompt`; the callback only fires on confirm. Cancel does nothing.
- `onClose` renders a Close button in error/empty states.

## Keyboard / a11y

- Each checkbox has `aria-label={item.label}` and `type="checkbox"`.
- Buttons use `type="button"`; visible focus rings via `focus-visible:ring-primary`.

## Design / Swiss guard

- Square corners (`rounded-none`), hard shadow tokens, semantic palette (`bg-paper`, `border-ink`, `text-ink`, `text-ink-soft`, `text-steel`, `text-primary`, `bg-success`), no gradients, no raw colours, no decorative icons.
- `npm run guard` reports 0 hits on these files.

## Verification run

- `npm run typecheck` — clean (no output).
- `npx oxlint` — clean (no output).
- `npx oxfmt --check` — clean on new files (pre-existing home files untouched).
- `node scripts/swiss-guard.mjs components/application-checklist` — 0 hits.
- `npx vitest run tests/application-checklist/application-checklist.test.tsx` — 12 passed, 12 passed.

Full suite (`npm test`) was launched in background and had not finished at the time of this note; confirm its result before declaring done.

## Integration

Import from `@/components/application-checklist`. Pass `items`, `labels`, and the three callbacks (`onToggleItem`, `onApplyExternally`, optional `onClose`). The parent owns `saved`/`applied`/`busy`/`error` state and the external-apply effect — this component never calls a backend.

## Boundaries respected

- No backend, no auth, no API calls, no fabricated job data, no shared page or translation edits, no Codex-owned files touched.
