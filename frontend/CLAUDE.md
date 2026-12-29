# Frontend instructions

These instructions apply to frontend/. The project root and Resume-Matcher/ are separate contexts with their own guidance.

## Stack and commands

- Next.js App Router, React 19, TypeScript strict mode, Tailwind CSS v4.
- Package manager: npm. Node engine declared in package.json: 24.22.1.
- Run commands from frontend/.
- Available scripts: npm run dev, npm run build, npm run start, npm run lint, npm run typecheck, npm run test, npm run guard.
- Use the task-relevant existing checks and report their real result.

## Current routes

- / renders components/home/hero.tsx.
- /dashboard manages resume records and actions.
- /opportunities searches public ATS boards (Greenhouse, Lever, Ashby) and job aggregators.
- /companies researches source-attributed company evidence.
- /readiness runs evidence-based role readiness review with GitHub/market snapshots.
- /roadmaps displays curated learning tracks and completion progress.
- /weekly-plan manages bounded weekly action plans.
- /resume-wizard builds a resume.
- /tailor tailors a resume to pasted job text.
- /queue manages queued tailoring work.
- /tracker manages application records.
- /settings manages configuration and preferences.
- /resumes lists resumes (index/redirect).
- /resumes/[id] displays a resume.
- /print/resumes/[id] and /print/cover-letter/[id] render print views.

## Baseline browser policy

- Use Baseline Widely Available web platform features natively without polyfills.
- Gate Newly Available / Limited Availability features (e.g. Sanitizer API `setHTML`, HTML `popover`, `@starting-style`) with runtime feature detection and fallbacks.
- Keep `SafeHtml` (`components/resume/safe-html.tsx`) as a Server Component using pure-JS allowlist sanitization (`lib/utils/html-sanitizer.ts`), never `isomorphic-dompurify`/`jsdom`.

Confirm route files in app/ before adding or changing a route.

## Data access

- Keep frontend API calls in lib/api/ and use the existing client/types. Check the corresponding FastAPI router and Pydantic schema before changing a contract.
- Do not add app/api/ routes casually. next.config.ts proxies /api/* to the backend, and a filesystem route can take precedence over that rewrite.
- The print pages have server-rendering requirements. Inspect their current data flow before changing client/server boundaries.
- Components should not reach around existing API helpers to make backend calls.

## Localization

- UI translations are in messages/*.json and loaded through lib/i18n/.
- en.json defines the Messages TypeScript shape. Keep every supported locale structurally aligned when adding or changing keys. Current locale files are en, es, fr, ja, ko, pt-BR and zh.
- Use useTranslations() in client components and the established server translation helper in server-rendered print pages.
- Preserve interpolation placeholders exactly across locale files.

## UI conventions

- Follow the Swiss visual system in app/(default)/css/globals.css and nearby components. Use existing color, typography, spacing and shadow tokens.
- Prefer components/ui primitives and PageFrame/PageHeader where the surrounding screen uses them.
- Use buttonClass for links styled as buttons. Keep semantic controls, visible keyboard focus and accessible names.
- Use formatDate and existing localization utilities instead of ad hoc date formatting.
- Respect prefers-reduced-motion and existing motion helpers.
- Treat resume and print rendering as specialized layouts. Avoid broad CSS changes that alter pagination or printable output without checking affected templates.

## Change discipline

- Inspect neighboring components, types, translations, API clients and tests before changing shared behavior.
- Keep state ownership consistent with the current feature. Do not add another context or state library for a local interaction.
- Preserve upload, preview, save and tracker flows. Resume changes must retain source facts and expose AI-generated edits for review.
- Add only dependencies that solve a demonstrated need.
- Update this file when route structure, commands or durable frontend conventions change.
