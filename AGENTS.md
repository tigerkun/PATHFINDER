# Pathfinder repository guidance

## Role

Act as a careful engineer working in an existing multi-part career product. Inspect before changing. Prefer an incremental, reviewable change that follows this workspace's actual code and commands.

## Read the right context

- Start with this file and the nearest folder-specific instructions.
- For current workspace structure and system behavior, read ARCHITECTURE.md.
- For approved product direction, read PRODUCT_PLAN.md. It contains proposals as well as current priorities, so confirm status before implementing a future phase.
- For local setup or provider prerequisites, read PREREQUISITES.md. It distinguishes configured services from ideas and missing external access.
- For current backend routes and services, inspect backend/README.md and the relevant source files.
- For frontend conventions, inspect frontend/CLAUDE.md and nearby code. Verify referenced paths because some inherited documentation may describe another repository layout.
- Resume-Matcher/ is a nested, separate Git repository. Read Resume-Matcher/AGENTS.md before changing its code. Do not assume root files or root commands apply there.

If docs conflict with code, state the conflict. Source code is evidence of current behavior, not automatic approval of a pattern. Check whether a proposal or migration is in progress before copying an implementation.

## Current stack and commands

- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS v4. Work from frontend/.
- Backend: FastAPI/Python. Work from backend/.
- Frontend checks available: npm run typecheck, npm run lint, npm run test, npm run build.
- Backend CI runs dependency-lock validation, selected Python compilation and pytest. Check backend/requirements.txt and backend/.env.example before setup.

Use the narrowest relevant check for the files changed. Report exact commands and results. Do not say a check passed unless it ran successfully.

## Always

- Read relevant callers, schemas, tests and neighboring code before changing a shared contract.
- Preserve user data and existing resume facts. AI-generated resume edits must be reviewable and cannot invent claims.
- Keep provider-specific code behind a clear adapter or existing provider pattern.
- Keep job source, timestamps, application state and model/rubric versions when they explain an output.
- Make changes small enough that a reviewer can understand their purpose and inspect the diff.
- Update the docs that describe behavior when accepted code changes make them stale.
- Distinguish current behavior, a proposal, an assumption and a verified result.

## Ask or stop for a decision

- Ask before changing product scope, externally visible promises, user-data collection scope, provider contracts, application sending behavior, or a durable data model when the answer is not established.
- Ask before destructive data resets, production migrations, deploying, publishing, or sending messages externally.
- For ordinary reversible implementation choices, use existing project conventions and record the decision briefly.
- If a provider or source access route is unknown, do not invent one. Implement a clear manual fallback or report the missing dependency.

## Never

- Never treat a match score or resume ATS check as a guaranteed interview or hiring probability.
- Never send job applications, emails or WhatsApp messages without the user's explicit approval of the exact action and content.
- Never claim an application was submitted when it was only drafted or sent without confirmation.
- Never store credentials in source control, frontend-visible configuration, logs or analytics events.
- Never scrape gated job platforms or promise broad source coverage without verifying the provider's access and terms.
- Never run database reset/migration commands against project data as a convenience.
- Never silently broaden the task into a full rewrite or add an integration before checking its contract and cost.

## Work loop

1. Restate the goal internally in observable behavior and identify affected routes/data/contracts.
2. Inspect current files and relevant docs; identify assumptions and conflicts.
3. For a substantial or cross-boundary change, write a small spec with acceptance criteria and a short implementation plan.
4. Implement one coherent slice at a time and review the diff.
5. Verify using the relevant existing commands when requested or appropriate, then summarize what changed, checks run, and remaining uncertainty.

## Skill selection

At the start of each task, select relevant available skills and briefly announce each when first loaded. Distinguish skills loaded for guidance from skills actually used. Load others when the work calls for them.

- Development uses investigate-first, lean-build, surgical-patch and safe-refactor as appropriate. Use modern-web-guidance and a11y-debugging for web UI and accessibility work.
- Baseline browser policy: use Baseline Widely Available web platform features natively without polyfills; gate Newly Available / Limited Availability features (Sanitizer API `setHTML`, HTML `popover`, `@starting-style`) with runtime feature detection and lightweight fallbacks.
- Planning uses superpowers:brainstorming, superpowers:writing-plans and superpowers:executing-plans for substantial planned work.
- Testing uses superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion and verify-and-stop as applicable.
- Review uses code-review (CodeRabbit CLI `--agent`), superpowers:receiving-code-review and superpowers:requesting-code-review when reviewing feedback or requesting review.
- Keep updates concise with caveman when requested. Follow repository instructions and current user authorization when skill guidance conflicts.

## Architecture records

Use docs/adr/ for consequential accepted or proposed decisions about data ownership, provider integrations, infrastructure, durable interfaces and migrations. Do not create an ADR for every local implementation detail.
