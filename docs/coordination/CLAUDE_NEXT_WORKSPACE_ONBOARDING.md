# Claude task — workspace onboarding

Paste the following into Claude Code.

---

Implement an isolated, accessible first-run career workspace guide for Pathfinder. Read AGENTS.md, ARCHITECTURE.md, PRODUCT_PLAN.md, frontend/CLAUDE.md and the pathfinder-project, frontend-skill, investigate-first, TDD and verification skills if available.

Own only `frontend/components/workspace-onboarding/**`, `frontend/tests/workspace-onboarding/**` and `docs/coordination/CLAUDE_WORKSPACE_ONBOARDING.md`. Leave the mascot, dashboard, shared translations, API and other files to Codex. Do not commit or deploy.

Build a typed, presentational guide for the existing workflow. Support choosing a target role, finding opportunities, reviewing evidence, tailoring a resume and tracking applications. Accept step status, localized labels and navigation targets through props. Show completed and current steps, keyboard-accessible links, an empty state and a dismiss callback. Do not infer completion, collect data, make API requests or invent routes. Verify actual route paths before proposing targets. Use existing Swiss primitives and reduced-motion conventions. Keep the layout usable on narrow screens.

Write interaction and accessibility tests first. Run focused Vitest, TypeScript, lint, format and Swiss guard checks. Record exact results and the exported prop contract in your handoff. Leave page wiring and translation integration to Codex.

---
