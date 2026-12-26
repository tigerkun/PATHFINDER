# Pathfinder architecture

**Status:** Current-state map and proposed direction. Current behavior below was inspected on 23 December 2026. Target sections are proposals and do not imply that those features exist.

The detailed target boxes, boundaries, Mermaid flows, data ownership rules, API shortlist, and delivery gates live in [docs/ARCHITECTURE_TARGET.md](docs/ARCHITECTURE_TARGET.md). This root file remains the short current-state map.

## Product boundary

Pathfinder is an evolving career workspace. The checked-in app currently provides resume creation and management, tailoring, ATS-style checks, writing assistance, interview preparation, job/application records, and a tracker. It does not currently provide a unified external job-search feed, a calibrated hiring probability, or a production Gmail/WhatsApp auto-application service.

Product direction lives in PRODUCT_PLAN.md. For present behavior, source code and executable configuration take precedence over older plans or claims in documentation. If these disagree, record the discrepancy and update the right artifact.

The project review and prioritized remaining work are recorded in [docs/PROJECT_REVIEW.md](docs/PROJECT_REVIEW.md).

Current local additions: `/opportunities` searches user-selected public Greenhouse, Lever and Ashby boards through read-only adapters. Listings are not persisted. `/companies` has a bounded, source-linked Firecrawl search endpoint; it needs a server-side `FIRECRAWL_API_KEY`. Search snippets are grouped by text cues into openings, pay, workplace discussion and other sources. Groups do not verify company identity, vacancy status or claims. `/roadmaps` has curated static tracks, browser-local progress and links into resume, opportunity, company research and tracker flows; it is not personalized or synced. `/api/v1/integrations/status` reports configured integrations without returning secret values. Company-level auth, user-scoped credits, billing and full user-owned data are not implemented.

## Workspace map

The stateless `/readiness` page calls `POST /api/v1/readiness/review` to compare user-entered role requirements with self-reported skill evidence. The versioned rubric reports exact normalized matches and gaps. It does not persist profiles, fetch market data or predict hiring outcomes. See [the review specification](docs/specs/006-role-evidence-review.md).

Opportunity search includes a small reviewed board registry and manual board
entry. Results retain provider attribution, check times and partial failures.
Exact duplicate IDs or URLs are removed, with the count shown. Board examples
do not establish comprehensive coverage or verified employer identity.

An opportunity can open a description review and pass the reviewed text to
tailoring through a single-use, 15-minute tab-local handoff. The URL contains
only an opaque token. The existing diff confirmation saves the resume and
attempts to create a Saved tracker card. Public source context is retained in
job metadata and tracker notes. See [the handoff specification](docs/specs/009-opportunity-tailoring.md).

Tracker details suggest actions based on the recorded status. These links do
not change status or infer skills. Readiness gaps can create a tab-local weekly
plan with curated topic links where available.

After review, users can explicitly create a `/weekly-plan` from up to three gaps. The browser tab stores the plan and completion in session storage. Actions link to curated roadmap topics, opportunities and tailoring. No account sync or server storage is involved. See [weekly guidance](docs/specs/008-weekly-guidance.md).

The top-level PATHFINDER directory does not itself contain a Git repository. The nested Resume-Matcher directory is its own repository and has separate contribution and agent instructions. Do not assume root and nested projects share Git history or release workflows.

| Area | Current responsibility |
|---|---|
| frontend/ | Next.js App Router, React, TypeScript, Tailwind, resume dashboard/builder, tailor, queue, tracker, settings, print rendering and localization |
| backend/app/main.py | FastAPI setup and router mounting |
| backend/app/routers/ | HTTP endpoints grouped by feature |
| backend/app/services/ | Resume parsing, tailoring, ATS checks, writing, interview prep, provider integrations, queue/progress helpers |
| backend/app/repositories/ | SQLite, Supabase, Firestore and in-memory repository adapters |
| backend/app/schemas/ | Pydantic request and response schemas |
| backend/app/mcp_server/ | MCP server and resume/job tools |
| backend/tests/ | Backend tests |
| frontend/tests/ | Vitest tests |
| Resume-Matcher/ | Separate nested repository. Its relationship to root frontend/backend is not yet documented |
| backend/ARCHITECTURE.md | Backend-specific current map and backend evolution direction |

## Current request path

The Next.js frontend calls backend functions through frontend/lib/api/. Feature code should use that API layer rather than adding ad hoc backend fetches in UI components. The FastAPI entry point is backend/app/main.py, which mounts feature routers and middleware.

    Browser UI → frontend/lib/api → FastAPI routers → feature services → repositories and optional providers

This is a simplified map. Not every route follows the same service/repository path, and not every feature uses a provider.

## Current data and job execution

- Backend configuration supports SQLite and optional Supabase for selected repositories. Firestore and in-memory adapters also exist.
- Prediction JobApplicationService creates an asyncio task in the API process. This is not a separate durable worker queue.
- queue_worker.py and progress services support feature-level work. Verify exact persistence and lifecycle before reusing them for external job crawling.
- Several local database files exist in the workspace. Treat them as project data and do not overwrite or reset them as part of ordinary feature work.
- API startup validates authentication configuration. Only selected routes enforce it. The frontend proxy can reach other routes, including local configuration and reset operations. Keep the app on a trusted local machine until access control and per-user ownership are implemented.

## Existing domain capabilities

| Capability | Existing code to inspect first |
|---|---|
| Resume CRUD, parsing and export | backend/app/routers/resumes.py, backend/app/services/parser.py, resume repositories, frontend/lib/api/resume.ts |
| Tailoring and preservation | backend/app/services/refiner.py, improver.py, resume_preservation.py, frontend/app/(default)/tailor/page.tsx |
| ATS-style checks | backend/app/services/ats.py and backend/app/services/ats_parse/ |
| Application tracking | backend/app/routers/applications.py, backend/app/services/job_application_service.py, tracker frontend and repositories |
| LLM provider configuration | backend/app/services/ai_provider.py, backend/app/llm.py, config router and frontend config client |
| Interview preparation | backend/app/services/interview_prep.py and related schemas/router |
| Async prediction jobs | backend/app/services/prediction_application_service.py, queue_worker.py, job repositories and prediction router |

## Proposed product architecture

Add capabilities as feature modules behind existing conventions. Avoid a second resume data model and avoid putting matching, message delivery, scheduling and retrieval into one large service.

    Next.js workspace → FastAPI → profile/consent, normalized jobs, matching, resume, roadmap, applications
                                          ↓
                              source adapters → employer ATS feeds / licensed data / approved Firecrawl URLs
                                          ↓
                              durable background queue → refreshes and later opt-in notifications

### Boundary rules

- Source adapters fetch or receive data and preserve source identity, timestamps and provider status. They do not decide candidate fit.
- Job normalization maps provider data into one schema, deduplicates records and expires stale listings.
- Matching applies hard eligibility filters and a versioned relevance rubric. It returns evidence and missing requirements, not an unsupported hiring probability.
- Resume tailoring creates a versioned proposal from the selected job and existing resume. Preserve factual source content and expose edits for review.
- Roadmap planning selects reviewed nodes and resources. AI can personalize ordering and explanation, but cannot fabricate resources or prerequisites.
- Application state is authoritative for drafted, approved, submitted and outcome states. Sending a message is not proof an application succeeded.
- Notifications deliver reminders and alerts. They do not own job or application state.
- External integrations have provider-specific credentials, scopes, terms, timeouts, rate limits and failure handling behind interfaces.

## Proposed core records

Build only records needed for the phase being implemented.

- profiles: owner, target roles, education/work context and preferences.
- profile_connections: provider, scopes, consent time, refresh status and disconnect state.
- evidence_items: claim, source, verification state and relation to a skill.
- job_sources: provider, access method, enabled state, schedule, terms review date and health.
- jobs: normalized listing, provenance, first-seen/last-checked, status and duplicate key.
- matches: profile/job/rubric versions, reasons, missing requirements and feedback.
- resume_versions: master or tailored snapshot, source resume, job link and edit summary.
- applications: user/job/resume link, status history, dates and confirmation source.
- roadmap_tracks/nodes/edges/progress: curated content with versioning and evidence.
- recommendations: reason, linked action, due date and state.

All user-owned records need an owner boundary. Keep secrets and access tokens out of browser storage and logs. Do not add a broad schema until a first connector has been validated.

## Integration policy

Use the source registry in PRODUCT_PLAN.md as a shortlist, not as commitments. Verify official docs, access, license, terms, cost, market coverage, freshness and retention before adding a source. Firecrawl can retrieve public pages but does not grant permission to republish content.

For new connectors, define an interface and a contract fixture for normalized output. Implement one provider first. Keep attribution and apply links. Make imports idempotent. Do not let provider HTML or model output bypass user-visible validation.

## Architecture decision records

Create docs/adr/NNNN-short-title.md for decisions that change durable interfaces, data ownership, provider commitments, infrastructure, privacy scope or migration direction. Small local bug fixes do not need an ADR.

Each ADR has status (proposed, accepted, superseded or rejected), context and constraints, decision and alternatives, consequences and migration/rollback plan, and validation owner/date. Keep proposed decisions visibly proposed until accepted. Update architecture docs after an accepted decision changes the system.

## Quality attributes to measure

- Correctness: imported fields and profile evidence trace to sources; resume edits never invent facts.
- Freshness: listings show source and last-checked; stale listings are hidden or marked.
- Reliability: refreshes retry without duplicate records or application submissions.
- Privacy: connections are optional and scoped; user data is isolated; disconnect/delete behavior is defined.
- Explainability: each match or readiness result shows factors, evidence and missing data.
- Maintainability: provider-specific behavior is isolated and API contracts are typed.
- Accessibility: workflows support keyboard and assistive technology and reduced motion.
- Cost: monitor per-user provider and model spend before frequent refreshes.

Set measurable thresholds only after baselines and owner agreement. Do not invent targets without a deployment need.

## Verification and delivery

Frontend scripts provide npm run typecheck, npm run lint, npm run test and npm run build. Backend CI installs locked requirements, checks compilation and runs pytest. For each change, choose checks that cover changed behavior and report exact commands/results. Do not reset a database or run a migration against user data without authorization.

The current .github/workflows/backend-ci.yml covers backend paths. Frontend scripts exist, but a matching frontend GitHub Actions workflow was not found in the inspected root workflow folder. Add one after deciding how this multi-root workspace is checked out and built in CI.

## Known documentation gaps

- backend/ARCHITECTURE.md previously described a smaller API than the code currently mounts.
- Root PROJECT_DNA.md and FRONTEND_ROADMAP.md describe an older GitHub prediction/Vite concept, while the checked-in frontend is Next.js Resume Matcher.
- Root workspace has no .git directory. The nested Resume-Matcher repository has separate rules and workflow.
- Product name and deployment boundary between root PATHFINDER and nested Resume-Matcher need an owner decision.
- A per-user auth/account model for the proposed workspace needs review before external profile integrations or private career data are added.
