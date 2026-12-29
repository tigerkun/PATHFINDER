# Pathfinder Comprehensive Resolution Plan

**Target Deliverable:** `C:\Users\tejas\OneDrive\Desktop\PATHFINDER\RESOLUTION_PLAN.md`
**Baseline Workspace:** `C:\Users\tejas\OneDrive\Desktop\PATHFINDER`
**Live Deployments Audited:** `https://pathfinder-web-ivory.vercel.app` (Frontend) · `https://pathfinder-api-nine.vercel.app` (Backend API)
**Authoritative Source Documents:** `SPEC.md`, `AUDIT_REPORT.md`, `GATE_RESULT.md`, `frontend_audit.md`, `backend_plugins_audit.md`, `live_deployment_audit.md`, `mwg_findings.md`, `PATHFINDER_CONTEXT.md`, `PRODUCT_PLAN.md`, `ARCHITECTURE.md`, `PREREQUISITES.md`, `AGENTS.md`, `docs/ARCHITECTURE_TARGET.md`, `docs/SECURITY_ROUTE_AUDIT.md`, `docs/deployment/vercel.md`, `frontend/CLAUDE.md`, `backend/ARCHITECTURE.md`.

> **Non-Mutation & Execution Boundary:** This document is a strictly read-only planning artifact. No source files, tests, configs, `.env` files, `.db` files, Git repositories, live Vercel deployments, or user-home configs (`~/.claude`, `~/.agents`, `~/.gemini`, `~/.codex`) were modified during its creation. Execution of Phases 1–5 requires completing the `<HARD-GATE>` Owner Sign-Off Checklist (Section 3.9) before irreversible schema, auth, Git, or production deployment mutations.

---

## 1. Executive Overview, Scope, Non-Goals & Anti-Goals

### 1.1 Problem Framing & Mission
Pathfinder is intended to be a self-sufficient career workspace—initially focused on Indian university students, recent graduates, interns, and early-career professionals—that connects **evidence-based readiness**, **multi-source job discovery**, **source-attributed company research**, **curated learning roadmaps**, **bounded weekly action plans**, **truthful resume tailoring**, and **user-confirmed application tracking** (`PATHFINDER_CONTEXT.md`, `PRODUCT_PLAN.md`).

The comprehensive read-only audit across the workspace and live Vercel deployments revealed six systemic fault clusters:
1. **Live Production Security & Crash Exposure:** Unauthenticated HTTP `200` access to `/api/v1/config/reset` (`RESET_ALL_DATA`), `/api/v1/config/api-keys`, `/api/v1/config/llm-api-key`, `/api/v1/resumes/list`, `/api/v1/applications`, `/api/v1/jobs/queue`, and `/api/v1/metrics`; SSR HTTP `500` crashes on `/resumes/[id]` and `/print/resumes/[id]` (`isomorphic-dompurify`/`jsdom`); backend CORS rejecting `https://pathfinder-web-ivory.vercel.app`; missing CSP/XFO/XCTO headers and permissive `Access-Control-Allow-Origin: *` on frontend HTML; exposed legacy Jinja UI on the API root; `/health` `404` & `/api/v1/health` shadowing; `/auth/callback` route prefix mismatch; and live-vs-local route/branding drift (`31c92f2`).
2. **Broken & Split Persistence + Unwired FastAPI Lifecycle:** Missing FastAPI `lifespan` leaves `queue_manager.start()` dead; missing `DatabaseBusyError` `503` handler; `SupabasePredictionRepository` async methods called synchronously (`TypeError: object of type 'coroutine' has no len()`); `DATA_BACKEND=sqlite` losing predictions via `InMemoryPredictionRepository`; three separate `.db` files; dead `Firestore*` classes; and stale `backend/frontend-sdk/`.
3. **Hostile End-User AI Gate & Unverified Metrics:** Mandatory personal LLM API key gates blocking `/dashboard`, `/tailor`, `/queue`, and `WritingPanel`; desktop-local providers (`ollama`, `claude_cli`, `chatgpt`, `agent`) exposed in cloud settings; dual unwired AI stacks (`google-generativeai` vs. `litellm`); `PathfinderScorer.calculate_iq` runtime `AttributeError` crash (`list.items()`); and fabricated `IQ` / `indian_salary` / `match_pct` / `"College Tier"` outputs.
4. **Fragmented Frontend Shell, Accessibility Violations & `Resume-Matcher` Leakage:** No unified navigation shell (dead-end `Back to Dashboard` subpages), nested `<main>` landmarks, `13+` form/label/focus console issues, JSX `0` leak on `/companies`, broken aggregator tailor handoff regex, missing offline state, dual motion libraries (`framer-motion` + `motion` alias), unused `@upstash/redis`, and `Resume Matcher` / `@srbhr` branding across 20 locale keys, `logo.svg`, `version.ts`, and backend identifiers.
5. **Workspace, Git, Plugin & Test/CI Failures:** Missing root `.git` alongside nested `Resume-Matcher/.git`; broken `backend/venv/` (Python 3.14) vs. working `backend/.venv/` (Python 3.12.10); default `pytest` failing 8/87 due to `.env` import pollution; `oxfmt` failing 9 files; Swiss Guard failing 4 `[spacing]` hits; Vitest failing 3 files / 5 tests + 6 worker timeouts; broken cross-tool skill/RTK references; stale docs; and plaintext bearer token in `~/.codex/config.toml`.

### 1.2 Scope
This plan orders remediation into **6 dependency-ordered phases (Phases 0–5)** covering:
- **Phase 0:** Emergency live security, CORS/headers, SSR crash, health/OAuth route, and legacy Jinja UI containment.
- **Phase 1:** Owner `<HARD-GATE>` architectural sign-offs, root Git reconciliation, workspace/DB clutter cleanup, repo-level plugin/skill/doc harmonization, and a non-mutating owner runbook for `~/.` cleanup.
- **Phase 2:** FastAPI `lifespan`/`DatabaseBusyError`/event-loop fixes, Supabase Auth JWT + `owner_id` ownership isolation, SQLAlchemy persistence unification, legacy Jinja retirement, cold-start/latency optimization, operator-managed AI consolidation, and truthful backend surface fixes.
- **Phase 3:** Unified responsive frontend shell (`modern-web-guidance`), WCAG 2.2 accessibility (`a11y-debugging`), `motion` consolidation, `@upstash/redis` removal, `StatusCacheProvider` polling reduction, global offline state, complete `Resume-Matcher` de-branding/i18n parity, and surface-by-surface fixes across all 9 route groups.
- **Phase 4:** Backend `pytest.ini`/`conftest.py` isolation & coverage expansion, frontend `oxfmt`/Swiss Guard/Vitest/Playwright E2E fixes, `.github/workflows/{backend,frontend}-ci.yml`, and CodeRabbit CLI `--agent` quality gate.
- **Phase 5:** Staged Vercel Preview deployment, full automated + live browser + header/latency verification, owner-approved Production promotion, and complete documentation reconciliation.

### 1.3 Non-Goals & Anti-Goals
- **Non-Goals:**
  - Building a calibrated ML "hiring probability" or "chance of getting hired" percentage (`PRODUCT_PLAN.md` Phase 6 deferred until consented outcome data exists).
  - Building direct scrapers for LinkedIn, Naukri, Internshala, or Quora (use official APIs/partner programs if approved, or user-pasted URL/text fallback).
  - Launching school-student (minor) accounts, auto-apply bots, or unapproved Gmail/WhatsApp outbound automation in this remediation release.
  - Rewriting or merging `Resume-Matcher/` upstream source history into Pathfinder.
- **Anti-Goals (Hard Prohibitions per `AGENTS.md` & `PRODUCT_PLAN.md`):**
  - **Never** require end users to supply personal OpenAI/Gemini/Firecrawl keys to use hosted Pathfinder features.
  - **Never** ship unauthenticated database reset endpoints or shared API keys as user identity.
  - **Never** fabricate resume facts, employer reviews, salaries, proficiency claims, or hiring odds.
  - **Never** mark a drafted or copied application as `applied`/`submitted` without explicit user confirmation.
  - **Never** commit `.env` files, tokens, or personal credentials to Git or expose them in `NEXT_PUBLIC_*` variables.

---

## 2. Baseline Verification Snapshot

Calibrated against `GATE_RESULT.md` and `live_deployment_audit.md` (verified `2026-12-28`):

### 2.1 Local Workspace Verification Baseline (`GATE_RESULT.md`)

| Domain | Verified Baseline Command | Observed Baseline Outcome | Target Gate Condition |
|---|---|---|---|
| Backend venv (`backend/venv`) | `.\venv\Scripts\python.exe --version` | **BROKEN** — points to missing Python 3.14 (`C:\Users\tejas\AppData\Local\Python\pythoncore-3.14-64\python.exe`) | Deleted; single working `backend/.venv` (Python 3.12.10) |
| Backend tests (default `.env`) | `Set-Location backend; .\.venv\Scripts\python.exe -m pytest -p no:cacheprovider -v -ra --tb=short` | **FAIL (exit 1)** — **8 failed, 79 passed, 0 skipped** (`401` due to `.env` binding `API_AUTH_KEY` before test import); 2 runtime + 1 deprecation warning | **PASS (exit 0)** — **0 failed, 0 skipped**, 0 project/`pytest-asyncio` deprecation warnings, 0 unawaited-coroutine warnings *(third-party `fastapi/telemetry/_api.py:10` & offline `litellm` cost-map warnings tracked separately)* |
| Backend tests (isolated `.env` supabase) | `.\.venv\Scripts\python.exe -m pytest -p no:cacheprovider tests/test_api_basics.py tests/test_integrations_status.py tests/test_security_auth.py` | **FAIL (exit 1)** — **1 failed, 13 passed** (`TypeError: object of type 'coroutine' has no len()` at `analytics.py:18`; 3 unawaited-coroutine warnings) | **PASS (exit 0)** — passes in both SQLite and PostgreSQL/Supabase modes |
| Backend tests (env pre-set `sqlite`) | `DATA_BACKEND=sqlite` + test keys + `pytest` | **PASS (exit 0)** — **87 passed, 0 failed, 0 skipped**; 3 warnings | Baseline + expanded router/service/repo tests all passing |
| Backend Route Access Audit | `Set-Location backend; .\.venv\Scripts\python.exe scripts/audit_route_access.py` & `python -m pytest tests/test_route_access_audit.py -q` | **98 static declarations:** 13 with `require_api_key` ref, **85 without** | **0** unguarded sensitive/destructive/user-data routes against explicit auth matrix |
| Frontend TypeScript | `Set-Location frontend; npx tsc --noEmit --incremental false` | **PASS (exit 0)** — 0 errors | **PASS (exit 0)** — 0 errors |
| Frontend Lint & Format | `Set-Location frontend; npm run lint` (`oxlint && oxfmt --check "**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"`) | **FAIL (exit 1)** — `oxlint`: 0 errors (443 files); **`oxfmt --check`: 9 failing files** | **PASS (exit 0)** — 0 `oxlint` warnings/errors, 0 `oxfmt` failures |
| Frontend Swiss Guard | `Set-Location frontend; node scripts/swiss-guard.mjs` | **DRIFT (exit 0)** — **4 `[spacing]` hits** (`p-5`/`pl-5`) in `market-snapshot.tsx` (3) & `personal-roadmap.tsx` (1) | **PASS (exit 0)** — **0 unallowlisted hits**, `tests/swiss-guard.allowlist.json` = `{}` |
| Frontend Vitest | `Set-Location frontend; npx vitest run --reporter=verbose` | **FAIL (exit 1, 330.96s)** — **3 files / 5 tests failed** (`gl-effects.test.tsx`, `settings-community.test.tsx`, `swiss-guard.test.ts`), 182 passed / 1672 tests passed, **6 `[vitest-pool-runner]` worker timeouts** (`--maxWorkers=2` passes all 6 / 84 tests) | **PASS (exit 0)** — **0 failures, 0 timeouts, 0 stale tests**, direct page tests added |
| Frontend Production Build | `Set-Location frontend; npm run build` | **PASS (exit 0)** — compiled 23.4s, TS 88s, 15/15 static + dynamic routes | **PASS (exit 0)** + verified SSR execution of `/resumes/[id]` & `/print/resumes/[id]` |
| E2E Browser Suite | `frontend/tests/browser/reliability_flow.py` | Unattached to `npm test`, synthetic mocks only, omits all Pathfinder routes | Executable Playwright suite covering core + all Pathfinder routes |

### 2.2 Live Deployment Baseline (`live_deployment_audit.md`)

| Live Target / Probe | Observed Baseline Response | Target Gate Condition |
|---|---|---|
| `GET https://pathfinder-web-ivory.vercel.app/resumes/nonexistent-id` | **HTTP `500`** (`X-Matched-Path: /resumes/[id]`, `<html id="__next_error__">`) | **HTTP `200` or `404`** clean UI state, never `500` |
| `GET https://pathfinder-web-ivory.vercel.app/print/resumes/nonexistent-id` | **HTTP `500`** (`X-Matched-Path: /500`, global Next error) | **HTTP `200` or `404`** rendering `<div data-print-error="resume-unavailable">`, never `500` |
| Unauthenticated `GET /api/v1/config/{api-keys,llm-api-key,features}`, `/resumes/list`, `/applications`, `/jobs/queue`, `/metrics`, `POST /config/reset` | **HTTP `200`** (exposed unauthenticated on API & `/api/v1/*` proxy; `RESET DATABASE` visible in UI) | **`401`/`403`** unauthenticated; `/config/reset` disabled or admin-gated |
| `OPTIONS https://pathfinder-api-nine.vercel.app/api/v1/status` (`Origin: https://pathfinder-web-ivory.vercel.app`) | **HTTP `400`**, `Access-Control-Allow-Origin: None` | **HTTP `200`/`204`** with `ACAO: https://pathfinder-web-ivory.vercel.app` (and `400`/`403` for `evil.example.com`) |
| `GET /health` & `GET /api/v1/health` (API) | `/health` -> **HTTP `404`**; `/api/v1/health` shadowed by `meta.py` | Clean unshadowed `/health` & `/api/v1/health` returning `200` |
| `GET /auth/callback` & `GET /api/v1/config/chatgpt/models` | `/auth/callback` -> **`404`**, `/api/v1/auth/callback` -> **`403`** (`Resume Matcher`), `/chatgpt/models` -> **`502`** | Consistent with Trade-Off #1/#3 (clean `404`/`410` in hosted mode or `409` if local) |
| `GET /auth/github` & `GET /auth/me` (API `31c92f2`) | `/auth/github` -> **`503`**, `/auth/me` -> **`401`** (absent from local `backend/app/`) | Reconciled cleanly under Supabase Auth per Trade-Off #3 (zero live/local drift) |
| `GET /` & `/result?username=octocat` & `/static/css/style.css` (API) | Legacy `"Career Intelligence Engine"` / `"College Tier"` Jinja UI (`200`), `/static/css/style.css` (`404`) | Legacy Jinja UI retired/disabled on production API origin |
| `POST /api/v1/companies/research` & `POST /api/v1/opportunities/search` | `/companies/research` -> **`503` `RESEARCH_PROVIDER_NOT_CONFIGURED`**; `adzuna`/`jooble` -> **`source_not_configured`** (wrong UI message) | Live configured providers OR accurate non-error degraded state + truthful UI copy |
| `GET /favicon.ico`, `/robots.txt`, `/sitemap.xml`, `/resumes` (Web) | All **HTTP `404`** (`favicon.ico` causes console error on `/`) | `/favicon.ico`, `/robots.txt`, `/sitemap.xml` **`200`**; `/resumes` valid index/redirect (`!= 404`) |
| Frontend HTML Security Headers | `Access-Control-Allow-Origin: *`; **missing** `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | Enforced `CSP`, `XFO: DENY`, `XCTO: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`; **no `ACAO: *`** |
| Latency & Polling | API cold start **`7.09s`**; proxied `/api/v1/resumes/list` **`8.06s` timeout**; `10_000ms` `/config/llm-api-key` polling on every open page | Warm API `<1.5s`, proxied `/resumes/list` `<3s` (0 timeouts), no 10s polling storm |
| Live Console A11y Issues | `/opportunities` (3), `/companies` (3), `/readiness` (6), `/settings` (1 + password outside `<form>`), nested `<main>` on 4 routes | **0** browser console issues, **0** nested `<main>`, **0** Lighthouse a11y failures |

---

## 3. Architectural & Product Trade-Off Decisions (`brainstorming`) + Owner Sign-Off Checklist (`<HARD-GATE>`)

Per the `brainstorming` protocol, each architectural decision below frames the options, weighs concrete trade-offs, selects **one recommended target path**, and feeds into a formal `<HARD-GATE>` checklist before irreversible changes execute.

### 3.1 Trade-Off #1 — Hosted / Operator-Managed AI vs. BYOK Settings (plus Local-Only Providers)
- **Context:** `PATHFINDER_CONTEXT.md` requires *"avoid requiring end users to supply provider keys"* and a centrally managed AI service with clear availability/usage limits. Currently, `dashboard`, `tailor`, `queue`, and `writing-panel` lock out users without personal LLM keys, while `/settings` exposes 14 raw providers including cloud-incompatible local modes (`ollama`, `claude_cli`, `chatgpt`, `agent`).
- **Options:**
  - **Option A — Pure Operator-Managed SaaS AI:** Strip all BYOK key storage, `/config/llm-api-key`, `/config/api-keys`, and local providers (`ollama`, `claude_cli`, `chatgpt`, `agent`) completely.
    - *Trade-off:* Simplest cloud UI, zero SSRF `api_base` risk; breaks local-desktop Resume-Matcher compatibility and power-user local testing.
  - **Option B — Hosted Operator-Managed Default + Env-Gated Optional BYOK/Local Mode (`ENABLE_LOCAL_AI_PROVIDERS=false` in prod):** Operator-managed server AI (`Gemini` / `LiteLLM` with server-side per-user quotas & budget caps) is the zero-config default across all surfaces. Personal BYOK & local-only providers (`ollama`, `claude_cli`, `chatgpt`, `agent`) are hidden from production UI and rejected at API routes unless explicitly enabled in local/self-hosted mode (`ENABLE_LOCAL_AI_PROVIDERS=true` + SSRF-safe host allowlist).
    - *Trade-off:* Slightly more conditional config logic; preserves local developer ergonomics without confusing or blocking cloud users.
  - **Option C — Pure BYOK (Status Quo):** Keep requiring users to enter personal API keys in `/settings`.
    - *Trade-off:* Directly violates `PATHFINDER_CONTEXT.md` and blocks 100% of first-time student visitors on Vercel.
- **Recommended Target Path:** **Option B (Hosted Operator-Managed Default + Env-Gated Local/BYOK Mode).**
- **Rationale:** Immediately delivers the zero-config SaaS experience mandated by `PATHFINDER_CONTEXT.md` on Vercel, eliminates `claude_cli`/`chatgpt`/`ollama`/`agent` dead ends and SSRF risks in production, and preserves local development fallback cleanly behind an explicit server flag.

### 3.2 Trade-Off #2 — Persistence Unification (`database.py` SQLAlchemy vs. `repositories/*` + `DATA_BACKEND` + `Firestore*` + 3 `.db` Files)
- **Context:** Workspace contains 3 SQLite files (`PATHFINDER/jobs.db`, `backend/jobs.db`, `backend/data/resume_matcher.db`), dead `Firestore*Repository` classes (`firestore.indexes.json`), `DATA_BACKEND=sqlite` losing predictions to `InMemoryPredictionRepository`, `SupabasePredictionRepository` async/sync crashes, and `database.py` (SQLAlchemy) operating independently of `DATA_BACKEND`.
- **Options:**
  - **Option A — Unified SQLAlchemy Engine (`database.py`) on SQLite (Dev) / Supabase PostgreSQL (Prod):** Consolidate all durable tables (resumes, jobs, applications, tailoring previews, queue items, encrypted keys, readiness/prediction history, company dossiers) onto `backend/app/database.py` (`DATABASE_URL` = Postgres in prod, single SQLite file locally) with additive Alembic/SQL migrations. Convert prediction/job repositories to synchronous/async-aligned SQLAlchemy adapters, delete `Firestore*` + `InMemoryPredictionRepository` default + duplicate `jobs.db` files, and retire `tinydb` after migration verification.
    - *Trade-off:* Requires unifying legacy prediction schemas into SQLAlchemy models; leverages existing `database.py` already powering 80%+ of routes and live Postgres (`/api/v1/status` reports `postgresql`).
  - **Option B — Rewrite All 22+ `resumes.py`/`applications.py` Routes onto Supabase REST `repositories/*`:**
    - *Trade-off:* Massive rewrite of working SQLAlchemy CRUD, breaks local SQLite single-command dev, high regression risk.
  - **Option C — Keep Dual SQLAlchemy + `DATA_BACKEND` Split:**
    - *Trade-off:* Preserves schema drift, async/sync bugs, and multi-DB confusion.
- **Recommended Target Path:** **Option A (Unified SQLAlchemy Engine on SQLite Dev / Supabase Postgres Prod).**
- **Rationale:** Minimal rewrite surface, eliminates all 3 persistence split bugs (`SupabasePredictionRepository` `TypeError`, `InMemoryPredictionRepository` data loss, 3 `.db` files) at the root, and aligns local dev with live Supabase PostgreSQL.

### 3.3 Trade-Off #3 — Auth & Ownership Boundary (Supabase Auth vs. Custom Session vs. `require_api_key` + Live `/auth/github` & `/auth/me`)
- **Context:** `resumes.py`, `jobs.py`, `applications.py`, `config.py`, `enrichment.py`, `writing.py`, `resume_wizard.py`, `ats.py` have no auth or `owner_id`. Only `prediction.py`, `analytics.py`, `integrations.py` check shared `require_api_key` (`?api_key=` query param leak). Deployed branch `31c92f2` also carries unmerged `/auth/github` (`503`) and `/auth/me` (`401`).
- **Options:**
  - **Option A — Supabase Auth JWT / `HttpOnly` Proxy Session + Per-User `owner_id` + Strict Admin Boundary + Retire Standalone `/auth/github` & `/auth/me`:** Verify Supabase Auth JWTs server-side (signature, issuer, audience, expiry, `sub`), routed through Next.js same-origin `__Host-` / `HttpOnly` / `SameSite=Lax` / `Secure` cookies (or `Authorization: Bearer`). Scope all user tables by `owner_id` + Supabase RLS. Gate operator routes (`/api/v1/metrics`, key admin) behind explicit server `ADMIN_TOKEN`/admin role, disable `POST /api/v1/config/reset` in production, deprecate shared `require_api_key` as user identity and `?api_key=` query extraction, and replace live-branch `/auth/github` & `/auth/me` with Supabase Auth (GitHub OAuth optional via Supabase Auth).
    - *Trade-off:* Requires Supabase Auth configuration and additive `owner_id` migration; aligns 100% with `PRODUCT_PLAN.md`, `docs/ARCHITECTURE_TARGET.md`, and `docs/SECURITY_ROUTE_AUDIT.md`.
  - **Option B — Backend-Owned Custom JWT + Password/OAuth Routes (`/auth/github`, `/auth/me`):**
    - *Trade-off:* Re-implements password resets, email verification, OAuth token refresh, and session rotation from scratch while Supabase Auth is already in the chosen stack.
  - **Option C — Keep Shared `require_api_key`:**
    - *Trade-off:* Fails multi-user isolation (`SECURITY_ROUTE_AUDIT.md`: *"A shared key is not a user identity"*).
- **Recommended Target Path:** **Option A (Supabase Auth JWT / `HttpOnly` Proxy Session + `owner_id` RLS + Strict Admin Boundary).**
- **Rationale:** Satisfies every release gate in `docs/SECURITY_ROUTE_AUDIT.md`, eliminates live-vs-local `/auth/*` drift, and keeps all provider/JWT secrets off the browser.

### 3.4 Trade-Off #4 — `Resume-Matcher/` Nested Repo & Branding Cleanup
- **Context:** `Resume-Matcher/` is a nested `srbhr/Resume-Matcher` Git checkout inside `PATHFINDER/`. Upstream branding (`Resume Matcher`, `@srbhr`, `dsc.gg/resume-matcher`, `logo.svg`, `resume-matcher-ui`, 20 locale keys, backend `AGENT_NAME`, `resume_matcher.db`, `b"resume-matcher:keyed-digest:"`) leaks across Pathfinder.
- **Options:**
  - **Option A — Decouple `Resume-Matcher/` as Upstream Reference Only + Clean All Pathfinder Surfaces + Retain Attribution:** Exclude `Resume-Matcher/` from Pathfinder builds, CI, `.claude` discovery, and deployments (or relocate/submodule outside deploy roots). Strip 100% of upstream `Resume Matcher` branding, links, `logo.svg`, package names, locale keys, and internal identifiers from `frontend/` and `backend/` (using a dual-read fallback for `crypto.py` HMAC domain separation before key rotation), and place required upstream MIT/open-source attribution cleanly in an About / Open-Source Notice section.
    - *Trade-off:* Preserves legal license compliance and local reference history while delivering a clean Pathfinder identity.
  - **Option B — Merge `Resume-Matcher/` into Root Git:**
    - *Trade-off:* Pollutes Pathfinder commit history, merges conflicting `apps/backend` instructions, and blurs ownership.
  - **Option C — Delete `Resume-Matcher/` Immediately:**
    - *Trade-off:* Risky before verifying whether any upstream attribution or reference diff is still needed prior to root Git reconciliation.
- **Recommended Target Path:** **Option A (Decouple Reference Repo + Clean All Pathfinder Surfaces + Retain Attribution).**
- **Rationale:** Directly satisfies `PATHFINDER_CONTEXT.md` (*"keep independent branding and retain applicable attribution"*) and `AGENTS.md`.

### 3.5 Trade-Off #5 — Root Git Repository & Deployment Topology
- **Context:** `PATHFINDER/` lacks `.git`; live Vercel (`pathfinder-web-ivory.vercel.app`, `pathfinder-api-nine.vercel.app`) tracks `tigerkun/PATHFINDER` (`pathfinder-web-build-fix`, commit `31c92f2`) which has unmerged live code (`/auth/github`, `/auth/me`, older `/settings`). `frontend/next.config.ts` hardcodes `output: 'standalone'`. Legacy Jinja UI (`web.py`, `templates/`, `static/`) still serves at `https://pathfinder-api-nine.vercel.app/`.
- **Options:**
  - **Option A — Reconcile Root with `tigerkun/PATHFINDER` + Dual Vercel Projects + Conditional `output` + Retire Legacy Jinja UI:** Inspect remote `tigerkun/PATHFINDER` (`main` & `pathfinder-web-build-fix`), initialize/connect root `.git` on a dedicated reconciliation branch (never merging `Resume-Matcher/.git` or force-overwriting `31c92f2` without diff review), maintain dual Vercel projects (`frontend` + `backend`), set `output: process.env.VERCEL ? undefined : 'standalone'` in `frontend/next.config.ts`, and retire `backend/app/routers/web.py`, `backend/templates/`, and `backend/static/` (returning clean JSON service metadata or `404`/`307` on API `/`).
    - *Trade-off:* Requires careful diff inspection against `31c92f2` once Git is connected; preserves Docker portability (`standalone`) alongside Vercel-native SSR/routing and fixes CI workflows.
  - **Option B — Create Brand-New GitHub Repo Abandoning `tigerkun/PATHFINDER` History:**
    - *Trade-off:* Breaks existing Vercel project links and loses commit history.
  - **Option C — Monolith Single-Service Deployment:**
    - *Trade-off:* Violates `docs/deployment/vercel.md` and requires rebuilding Next.js/FastAPI hosting architecture.
- **Recommended Target Path:** **Option A (Reconcile Root with `tigerkun/PATHFINDER` + Dual Vercel Projects + Conditional `output` + Retire Legacy Jinja UI).**
- **Rationale:** Matches `docs/deployment/vercel.md` and `docs/ARCHITECTURE_TARGET.md`, unlocks Git-based CI and CodeRabbit CLI reviews, and eliminates live-vs-local drift.

### 3.6 Trade-Off #6 — Legacy Prediction (`PathfinderScorer` IQ & `AIReport`) vs. Evidence-Based Readiness Rubric
- **Context:** `PathfinderScorer.calculate_iq` crashes with `AttributeError` on `GitHubService.fetch_all`, invents `"innovation_quotient"` (`IQ`) and `+15%` simulated delta from arbitrary weights, and `AIReport` invents `indian_salary`, `match_pct`, `profile_score`, and `top_companies`.
- **Options:**
  - **Option A — Retire Fabricated Metrics & Standardize on Versioned Evidence-Based Readiness Rubric:** Remove `PathfinderScorer` IQ/delta and `AIReport` fabricated fields; fix the `GitHubService` / `project_evidence` schema contract; route all readiness and career evaluation through the transparent, versioned `readiness` rubric + cited `market_snapshot` (`PRODUCT_PLAN.md`, `docs/specs/006-role-evidence-review.md`).
    - *Trade-off:* Requires updating/re-scoping legacy `/api/v1/predict/*` endpoints or returning transparent structured readiness results; 100% compliant with product truth rules.
  - **Option B — Keep IQ & Fabricated Salary Behind a Disclaimer Banner:**
    - *Trade-off:* Violates `AGENTS.md` (*"no invented salaries, reviews, proficiency or hiring odds"*) and `PRODUCT_PLAN.md`.
  - **Option C — Train an ML Employability Model Now:**
    - *Trade-off:* Impossible without consented, representative, outcome-labeled application data (`PRODUCT_PLAN.md` Phase 6).
- **Recommended Target Path:** **Option A (Retire Fabricated Metrics, Standardize on Versioned Evidence-Based Rubric).**
- **Rationale:** Eliminates runtime crashes and deceptive AI numbers while keeping readiness explainable and grounded in verifiable evidence.

### 3.7 Trade-Off #7 — Motion Library Consolidation (`framer-motion` vs. `motion`) & Unused `@upstash/redis`
- **Context:** `frontend/package.json` installs both `"framer-motion": "13.4.4"` and `"motion": "13.4.4"` with `turbopack.resolveAlias` (`'motion/react': 'framer-motion'`) in `next.config.ts:21-24` (commented with `+43 KB gzip` LazyMotion tree-shaking rationale). `scripts/swiss-guard.mjs:113` enforces `motion/react` `m` (`LazyMotion`). `@upstash/redis` / `frontend/lib/redis.ts` is completely unused.
- **Options:**
  - **Option A — Standardize on `motion` (`motion/react` `m`) + Remove `framer-motion`, `turbopack.resolveAlias` & Dead `@upstash/redis`:** Uninstall `framer-motion` and `@upstash/redis`, delete `turbopack.resolveAlias` (`next.config.ts:21-24`) and `frontend/lib/redis.ts` (and `UPSTASH_REDIS_REST_*` from `frontend/.env.sample`), keep `motion` (`LazyMotion` strict mode via `m`), and verify bundle impact via `npm run build` and `npm run report:first-load` (`scripts/first-load-report.mjs`) before/after alongside `optimizePackageImports: ['motion']`.
    - *Trade-off:* Clean single dependency matching `swiss-guard.mjs`; requires verifying all `framer-motion` imports (if any) use `motion/react` and confirming first-load JS does not regress the `+43 KB gzip` LazyMotion tree-shaking budget.
  - **Option B — Standardize on `framer-motion` and Rewrite `swiss-guard.mjs` + All Imports:**
    - *Trade-off:* Unnecessary churn across all existing `motion/react` `m` components and Swiss Guard rules.
  - **Option C — Keep Dual Motion Libraries + Alias:**
    - *Trade-off:* Retains bloat, confusing aliasing, and contradictory agent instructions.
- **Recommended Target Path:** **Option A (Standardize on `motion/react` `m` + Remove `framer-motion`, `turbopack.resolveAlias`, and Dead `@upstash/redis`).**
- **Rationale:** Aligns `package.json`, `next.config.ts`, `swiss-guard.mjs`, and component imports cleanly while shrinking install/bundle overhead.

### 3.8 Trade-Off #8 — User-Level Plugin/Skill Cleanup vs. Repo-Level Configs
- **Context:** Cross-tool skill/RTK/plugin issues span both repo files (`.claude/settings.local.json`, `AGENTS.md`, `PREREQUISITES.md`, `.cursor/plans/`) and user-home files (`~/.claude`, `~/.agents`, `~/.gemini`, `~/.codex`), including a plaintext bearer token in `~/.codex/config.toml` and stale `Downloads\part-2 of pathfinder` destructive grants in `~/.gemini/config/config.json`.
- **Options:**
  - **Option A — Split Strictly: Automated Repo Fixes in Phase 1 + Explicit Non-Mutating Owner Runbook for `~/.`:** Fix all repo-committed configs/prompts/skills inside `PATHFINDER/` during Phase 1, and document exact, auditable manual commands for the machine owner to rotate/remove the `~/.codex/config.toml` token and prune duplicate/unrelated `~/.` plugins & stale grants.
    - *Trade-off:* Respects workspace containment and security boundaries; requires owner to run the short `~/.` checklist manually.
  - **Option B — Ignore User-Level Findings:**
    - *Trade-off:* Leaves an active plaintext token on disk and broken cross-tool skills/grants in daily workflows.
  - **Option C — Mutate `~/.` Automatedly from Project Agents:**
    - *Trade-off:* Forbidden by R2 non-mutation and workspace isolation boundaries.
- **Recommended Target Path:** **Option A (Repo-Level Fixes in Phase 1 + Non-Mutating Owner Runbook for `~/.`).**
- **Rationale:** Enforces strict non-mutation boundaries while ensuring every plaintext credential and plugin conflict is explicitly resolved.

---

### 3.9 Explicit Owner Sign-Off Checklist (`<HARD-GATE>`)

> **STOP GATE:** Do **NOT** execute irreversible database migrations, auth cutovers, Git history reconciliations, `Resume-Matcher` decoupling, or production Vercel deployments until the owner explicitly checks off each applicable gate below.

- [ ] **Sign-Off 1 — Git & Upstream Boundary:** Approve reconciling `C:\Users\tejas\OneDrive\Desktop\PATHFINDER` with `tigerkun/PATHFINDER` (inspecting diff against live commit `31c92f2` / branch `pathfinder-web-build-fix` on an integration branch) and decoupling nested `Resume-Matcher/` (retain attribution only; zero merge/push to `srbhr/Resume-Matcher`).
- [ ] **Sign-Off 2 — Database & Migration Window:** Confirm active Supabase project (noting `PREREQUISITES.md` flagged `intern` inactive), confirm backups of local SQLite files (`PATHFINDER/jobs.db`, `backend/jobs.db`, `backend/data/resume_matcher.db`), and approve additive SQLAlchemy/Postgres migrations + retirement of `Firestore*`, `tinydb`, and legacy Jinja UI (`web.py`, `backend/templates/`, `backend/static/`).
- [ ] **Sign-Off 3 — Auth & Admin Boundary:** Approve Supabase Auth JWT (`HttpOnly` proxy session) + per-user `owner_id` RLS, deprecation of shared `require_api_key` and live-branch `/auth/github` & `/auth/me`, and disabling/admin-gating `POST /api/v1/config/reset` in hosted environments.
- [ ] **Sign-Off 4 — AI Service Model & Quotas:** Approve operator-managed default LLM provider/model, server-side per-user quota/budget caps, `ENABLE_LOCAL_AI_PROVIDERS=false` in production, and retirement of `PathfinderScorer` IQ / `AIReport` fabricated salary/match outputs.
- [ ] **Sign-Off 5 — Product & India Launch Scope:** Confirm the 5 initial roadmap tracks (Frontend, Backend, Data Analyst + 2 remaining tracks, e.g., QA Automation & Product/Design) and external provider commercial/terms sign-off (`FIRECRAWL_API_KEY`, `ADZUNA_APP_ID`/`ADZUNA_APP_KEY`, `JOOBLE_API_KEY`, `GITHUB_TOKEN`).
- [ ] **Sign-Off 6 — Vercel Preview-to-Production Promotion:** Require passing Phase 4 CI/CodeRabbit gates and Phase 5 Preview verification gates before explicit promotion to production (`pathfinder-web-ivory.vercel.app` & `pathfinder-api-nine.vercel.app` with `output: process.env.VERCEL ? undefined : 'standalone'`).
- [ ] **Sign-Off 7 — Manual User-Home Security & Cleanup (`~/`):** Owner executes token rotation/removal in `C:\Users\tejas\.codex\config.toml`, prunes stale `Downloads\part-2 of pathfinder` grants in `C:\Users\tejas\.gemini\config\config.json`, and deduplicates `superpowers`/`caveman`/unrelated plugins across `~/.claude`, `~/.agents`, `~/.gemini`, and `~/.codex`.

---

## 4. Cross-Cutting Skill & Engineering Standards

Every engineering implementation task in Phases 0–5 MUST adhere to these three technical execution contracts alongside the `brainstorming` principles in Section 3.

### 4.1 `modern-web-guidance` Implementation Contract
- **Mandatory Pre-Implementation Step:** Before editing any UI, CSS, layout, form, dialog, or client-JS module, implementers MUST run:
  ```powershell
  npx -y modern-web-guidance@latest search "<topic-query>"
  npx -y modern-web-guidance@latest retrieve "<topic-ids>"
  ```
- **Baseline Browser Policy Documentation:** Explicitly document in `frontend/CLAUDE.md` and `AGENTS.md`:
  - **Baseline Widely Available** web platform features are used natively without polyfills.
  - **Baseline Newly Available / Limited Availability** features (e.g., native Sanitizer API `Element.prototype.setHTML`, HTML `popover`, Invoker Commands, CSS `@starting-style` + `transition-behavior: allow-discrete`) MUST use explicit runtime feature detection paired with lightweight/library fallbacks.
- **Concrete Platform Standards Mapped to Pathfinder Defects:**
  1. **`SafeHtml` & Rich-Text Sanitization (`frontend/components/resume/safe-html.tsx`, `frontend/lib/utils/html-sanitizer.ts`):**
     - Keep `SafeHtml` as a **Server Component** (never `'use client'`, zero `jsdom` / `isomorphic-dompurify` in SSR bundles).
     - Implement a deterministic pure-JS HTML allowlist parser/serializer supporting only `strong`, `em`, `u`, and `a` (`href`, `target`, `rel`) with strict `https:`/`http:`/`mailto:` protocol validation and stripped attributes/event handlers.
     - For client-rendered rich-text previews/editors only, feature-detect `'setHTML' in Element.prototype` (native Sanitizer API) and fall back to dynamic `import('dompurify')` configured with `ALLOW_ARIA_ATTR: false`, `ALLOW_DATA_ATTR: false`, `KEEP_CONTENT: false`, and `ALLOWED_TAGS: [...elements, '#text']`.
  2. **Landmarks, Navigation & Typography (`frontend/app/(default)/layout.tsx`, `frontend/app/layout.tsx`, `frontend/app/(default)/css/globals.css`):**
     - Render **exactly one** `<main id="content">` in `app/(default)/layout.tsx`; remove nested `<main>` tags from `/opportunities`, `/companies`, `/readiness`, and `/weekly-plan`.
     - Render skip link `<a href="#content" className="visually-hidden ...">` as first focusable element inside `<header>`.
     - Build unified `<header>` + `<nav aria-label="Primary">` using a **single semantic `<ul>` tree** switching cleanly between wide inline layout (`ResizeObserver` checking `scrollWidth <= clientWidth`) and narrow native `popover="auto"` + `popovertarget` (conditionally loading `@oddbird/popover-polyfill` only when `!Object.hasOwn(HTMLElement.prototype, "popover")`). Mark active route with `aria-current="page"` (not color alone; `>= 3:1` contrast).
     - Enforce **single `<h1>`** per page, sequential heading hierarchy (`h1` -> `h2` -> `h3`, fixing `/companies` `h2` -> `h4` skip), native `<button>`/`<Link>` controls (replacing clickable `<div onClick>` in `roadmap-catalog.tsx`), `aria-hidden="true"` on decorative SVGs, `role="img"` + `<title>`/`aria-label` on informative SVGs, minimum `24x24px` (`48x48px` recommended touch/form targets via `@media (pointer: coarse)`), `:focus-visible` with `outline` + `outline-offset`, SSR `<html lang={resolvedLocale}>`, and unique front-loaded `<title>` per route.
  3. **Forms & Validation (`opportunities`, `companies`, `readiness`, `settings`):**
     - Use explicit `<label htmlFor="...">` + matching `id` and `name` on every `<input>`, `<select>`, `<textarea>`.
     - Wrap password/API-key inputs inside `<form>` with explicit `autoComplete`, `autoCorrect="off"`, `autoCapitalize="none"`, `spellCheck={false}`, `enterKeyHint`, and IME-safe `if (e.nativeEvent.isComposing) return;` on Enter submission.
     - Attach `aria-describedby` **only** when the referenced hint/error element exists in the DOM (fixing broken `opportunity-keywords-hint` / `opportunity-location-hint`).
     - Validate on `blur` (once touched) and `submit` (routing focus to the first invalid field or error summary), clear error state on `input`, style invalid fields with `:user-invalid` rather than `:invalid`, and **never** disable submit buttons solely to hide validation errors.
  4. **Dialogs & Modals (`components/ui/dialog.tsx`, `confirm-dialog.tsx`, `card-detail-modal.tsx`, `subscription-risk-dialog.tsx`):**
     - Migrate custom overlay modals to native `<dialog>` opened via `showModal()`.
     - Remove redundant `role="dialog"`, `aria-modal="true"`, manual JavaScript focus traps, and `document.body.style.overflow = 'hidden'` hacks.
     - Prevent background scroll chaining via CSS `dialog:modal { overscroll-behavior: contain; }` and `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }`.
     - Preserve `dismissible={false}` behavior via native `cancel` event (`e.preventDefault()`) + gated close button/backdrop behavior; preserve exit animations using CSS `@starting-style` + `transition-behavior: allow-discrete` (or `AnimatePresence` + `useIsPresent()` synchronization).
     - Set `aria-labelledby` pointing to the modal heading, `autoFocus` on the safe/primary control, and reset `dialog.returnValue = ''` on `close`.
  5. **Motion & Reduced Motion (`globals.css`, `block-dissolve-provider.tsx`, `gl-canvas.tsx`, `pixel-beams.tsx`):**
     - Animate compositor-only properties (`opacity`, `transform`/`translate`).
     - Wrap CSS animations inside `@media (prefers-reduced-motion: no-preference)` or slow parameters inside `@media (prefers-reduced-motion: reduce)`—never use global `animation-duration: 0.01ms !important` overrides.
     - Guard `BlockDissolveProvider.start()` internally against `prefers-reduced-motion` and `effectsEnabled === false`.
     - Provide a visible pause/stop toggle (WCAG 2.2.2) for persistent background canvas animations (`GLCanvas` / `PixelBeams` running `> 5s`), memoize caller `tokens`/`profiles` references, and provide `getAnimations()` fallback when skipping `transitionend`/`animationend`.
  6. **Security Headers, CORS & Session Cookies (`frontend/next.config.ts`, `backend/app/main.py`):**
     - Remove `Access-Control-Allow-Origin: *` from frontend HTML routes.
     - Configure Next.js security headers (`Content-Security-Policy-Report-Only` in Preview -> enforced `Content-Security-Policy` with `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`; `X-Frame-Options: DENY`; `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy: camera=(), geolocation=(), microphone=()`; `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`; `Cross-Origin-Opener-Policy: same-origin-allow-popups`; `Cross-Origin-Resource-Policy: same-origin`).
     - Enforce strict backend `CORSMiddleware` (`allow_origins=settings.effective_cors_origins`, `allow_credentials=True`), add `Sec-Fetch-*` verification where appropriate for non-navigational mutations, and replace `?api_key=` with `__Host-` / `HttpOnly` / `SameSite=Lax` / `Secure` proxy session cookies.

### 4.2 `a11y-debugging` Chrome DevTools MCP Verification Runbook
Execute across all 14 `(default)` UI routes (`/`, `/dashboard`, `/opportunities`, `/companies`, `/readiness`, `/roadmaps`, `/weekly-plan`, `/tracker`, `/queue`, `/tailor`, `/builder`, `/resume-wizard`, `/resumes/[id]`, `/settings`) during Phases 3 and 5:

1. **Lighthouse Automated Audit (Navigation Mode + Filtered Output):**
   - Run `lighthouse_audit` with `mode: "navigation"` on each target route (`pageId` from `list_pages`/`new_page`).
   - Filter failing audits without loading full JSON into context using Node:
     ```bash
     node -e "const r=require('<path/to/report.json>'); Object.values(r.audits).filter(a=>a.score!==null && a.score<1).forEach(a=>console.log(JSON.stringify({id:a.id, title:a.title, items:a.details?.items})))"
     ```
   - Assert **0** failing accessibility audits (`score < 1`).
2. **Browser Console Accessibility Issues:**
   - Run `list_console_messages(types: ["issue"], includePreservedMessages: true)`.
   - Assert **0** form-field `id`/`name`, missing-label, invalid-ARIA, or DOM form issues across all 14 `(default)` UI routes (`/`, `/dashboard`, `/opportunities`, `/companies`, `/readiness`, `/roadmaps`, `/weekly-plan`, `/tracker`, `/queue`, `/tailor`, `/builder`, `/resume-wizard`, `/resumes/[id]`, `/settings`).
3. **Accessibility Tree & Visual Order:**
   - Run `take_snapshot` + `take_screenshot`.
   - Confirm: single `<main>`, single `<h1>`, sequential heading levels, accessible names on all icon buttons, `alt` text on informative images (`aria-hidden="true"` on decorative SVGs), and visual order matching DOM order.
4. **Mandatory `evaluate_script` Checks (`references/a11y-snippets.md`):**
   - **Snippet 1 — Find Orphaned Form Inputs** (expect `[]`):
     ```js
     () => Array.from(document.querySelectorAll('input, select, textarea'))
       .filter(i => {
         const hasId = i.id && document.querySelector(`label[for="${i.id}"]`);
         const hasAria = i.getAttribute('aria-label') || i.getAttribute('aria-labelledby');
         return !hasId && !hasAria && !i.closest('label');
       })
       .map(i => ({ tag: i.tagName, id: i.id, name: i.name, placeholder: i.placeholder }));
     ```
   - **Snippet 2 — Measure Tap Target Size** (pass interactive `uid` from `take_snapshot`; expect `>= 24x24` minimum, `>= 48x48` on touch/form controls):
     ```js
     el => { const rect = el.getBoundingClientRect(); return { width: rect.width, height: rect.height }; }
     ```
   - **Snippet 3 — Check Color Contrast** (pass text/control `uid`; expect `>= 4.5` normal text, `>= 3.0` large text/UI components):
     ```js
     el => {
       function getRGB(colorStr) {
         const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
         return match ? [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])] : [255, 255, 255];
       }
       function luminance(r, g, b) {
         const a = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
         return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
       }
       const style = window.getComputedStyle(el);
       const fg = getRGB(style.color), bg = getRGB(style.backgroundColor);
       const l1 = luminance(fg[0], fg[1], fg[2]), l2 = luminance(bg[0], bg[1], bg[2]);
       return { color: style.color, bg: style.backgroundColor, contrastRatio: ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2) };
     }
     ```
   - **Snippet 4 — Global Page Checks** (expect valid non-hardcoded `lang`, unique front-loaded `title`, responsive `viewport` without `user-scalable=no`, valid `reducedMotion`):
     ```js
     () => ({
       lang: document.documentElement.lang || 'MISSING - Screen readers need this for pronunciation',
       title: document.title || 'MISSING - Required for context',
       viewport: document.querySelector('meta[name="viewport"]')?.content || 'MISSING - Check for user-scalable=no (bad practice)',
       reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Enabled' : 'Disabled',
     })
     ```
5. **Keyboard Traversal & Modal Trap Verification:**
   - Exercise `press_key` (`"Tab"`, `"Shift+Tab"`, `"Escape"`) interleaved with `take_snapshot` on every page and open `<dialog>` (`CardDetailModal`, `ConfirmDialog`, `ManualAddApplicationDialog`, `SubscriptionRiskDialog`, mobile nav `popover`) to prove visible focus movement, modal focus containment, `Escape` dismissal (and `dismissible={false}` enforcement), and focus restoration to trigger on close.

### 4.3 `code-review` CodeRabbit CLI `--agent` Gate
Mandatory at the exit of **Phases 1, 2, 3, 4, and 5** (starting at Phase 1 once root `.git` is initialized/reconciled):
1. **Git Working Tree Precondition:** Verify root tree exists before `--dir`/`--uncommitted`/`--base` runs:
   ```powershell
   git -C "C:\Users\tejas\OneDrive\Desktop\PATHFINDER" rev-parse --is-inside-work-tree
   ```
2. **CLI & Auth Preflight:** Resolve canonical `coderabbit` binary path and verify auth (never auto-login, never echo tokens, follow `references/auth-recovery.md` if sandbox auth fails):
   ```powershell
   "<abs-path>\coderabbit.exe" auth status --agent
   ```
   Proceed **only** when `authenticated: true`.
3. **Secret Scan Pre-Check:** Inspect staged/unstaged/untracked diff scope for `.env`, API keys, JWT secrets, or tokens prior to running `review --agent` (since CodeRabbit CLI transmits diffs to CodeRabbit's API).
4. **Scoped Review Execution:**
   ```powershell
   "<abs-path>\coderabbit.exe" review --agent --uncommitted
   # or per phase: --base main / --committed / --dir backend / --dir frontend
   ```
5. **NDJSON Triage & Stop Condition:**
   - Parse output as NDJSON (heartbeats != completion). Reject `complete` with `status: review_skipped` or error/incomplete output as **non-passing**.
   - Preserve exact returned severities (`critical`, `major`, `minor`, `trivial`, `info`, `none` — never relabel as "Warning").
   - Fix **100% of `critical` and `major` findings** within authorized phase scope, re-run the same scoped `review --agent` command to confirm resolution, and stop once verified (no unbounded loops).

---

## 5. Phased Resolution Roadmap (Phases 0–5)

### Phase 0 — Immediate Live Security, CORS/Headers & SSR Crash Containment

**Goal:** Eliminate active internet-exposed security vulnerabilities, HTTP `500` SSR crashes, CORS rejections, shadowed health endpoints, and legacy Jinja exposure before feature or refactor work proceeds. *(Covers `AUDIT_REPORT.md` Sections `1.1`, `1.2`, `1.3`, `1.4`, `1.5`, `4.1`, `4.2`.)*

- **`P0-1` — Lock Down Unauthenticated Destructive, Credential & Metrics Routes**
  - **Files/Routes:** `backend/app/routers/config.py` (decorator/handler lines: `PUT /api/v1/config/llm-api-key` `157`/`169`, `POST /api/v1/config/llm-test` `269`/`281`, `POST /api/v1/config/api-keys` `611`/`623`, `DELETE /api/v1/config/api-keys` `710`/`722`, `DELETE /api/v1/config/api-keys/{provider}` `735`/`747`, `POST /api/v1/config/reset` `754`/`766`), `backend/app/routers/meta.py` (`GET /api/v1/metrics`), `backend/app/core/security.py`, `backend/app/routers/{resumes,jobs,applications,enrichment,writing,resume_wizard,ats,chatgpt}.py`, `frontend/app/(default)/settings/page.tsx` (`lines 1639-1656`).
  - **Action:** Disable `POST /api/v1/config/reset` in hosted/non-local environments (`ENABLE_DANGEROUS_ADMIN_RESET=false` default, returning `403`/`404`) and gate admin key/metrics endpoints behind explicit server-side admin verification; apply immediate caller auth enforcement across all user-data routers (`resumes`, `jobs`, `applications`, `enrichment`, `writing`, `resume_wizard`, `ats`, `chatgpt`) as interim containment until Phase 2 Supabase JWT + `owner_id` cutover; remove/hide `RESET DATABASE` and `CLEAR API KEYS` buttons from unauthenticated `/settings` UI.
  - **Acceptance Criteria:** Unauthenticated requests to `/config/reset`, `/config/api-keys*`, `/config/llm-api-key`, `/config/llm-test`, `/metrics`, `/resumes/*`, `/applications/*`, `/jobs/*` return `401`/`403` (and `/config/reset` returns `403`/`404` in production); unauthenticated `/settings` never renders destructive reset controls.

- **`P0-2` — Eliminate Vercel SSR HTTP `500` Crash on Dynamic Resume & Print Routes**
  - **Files/Routes:** `frontend/components/resume/safe-html.tsx`, `frontend/lib/utils/html-sanitizer.ts`, `frontend/components/dashboard/resume-component.tsx`, `frontend/app/(default)/resumes/[id]/page.tsx`, `frontend/app/print/resumes/[id]/page.tsx`.
  - **Action:** Remove `isomorphic-dompurify` (`jsdom`) completely from SSR execution paths. Keep `SafeHtml` as a Server Component backed by a pure-JS deterministic HTML allowlist parser/serializer (`strong`, `em`, `u`, `a` with `href`/`target`/`rel` and strict `https:`/`http:`/`mailto:` protocol checks; zero `jsdom`). Apply client-side `Element.prototype.setHTML` + dynamic `import('dompurify')` fallback solely on client-rendered rich-text previews/editors per Section 4.1.1.
  - **Acceptance Criteria:** `GET /resumes/nonexistent-id` and `GET /print/resumes/nonexistent-id` run on Node serverless SSR without throwing `500`, rendering clean error/unavailable states (`<div data-print-error="resume-unavailable">`).

- **`P0-3` — Fix Live Backend CORS, `HostGuardMiddleware` & Frontend Security Headers**
  - **Files/Routes:** `backend/app/main.py` (`lines 96-103`), `backend/app/host_guard.py` (`lines 26-58`), `backend/app/config.py` (`lines 424-431`), `frontend/next.config.ts`.
  - **Action:** Wire `CORSMiddleware` in `backend/app/main.py` to `settings.effective_cors_origins` (including `https://pathfinder-web-ivory.vercel.app`) with `allow_credentials=True`; replace `TrustedHostMiddleware` (`main.py:103`) with `HostGuardMiddleware(allowed_hosts=settings.effective_allowed_hosts)`; add Next.js `headers()` in `frontend/next.config.ts` setting `Content-Security-Policy` (Report-Only in preview -> Enforced), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, and eliminating `Access-Control-Allow-Origin: *` on frontend HTML pages.
  - **Acceptance Criteria:** `OPTIONS https://pathfinder-api-nine.vercel.app/api/v1/status` with `Origin: https://pathfinder-web-ivory.vercel.app` returns `200`/`204` with matching `ACAO`; `Origin: https://evil.example.com` is rejected; frontend HTML responses carry full security headers and zero `ACAO: *`.

- **`P0-4` — Contain Shadowed Health, Broken OAuth Routes, Live/Local Drift & Legacy Jinja Exposure**
  - **Files/Routes:** `backend/app/main.py` (`line 137`), `backend/app/routers/meta.py`, `backend/app/routers/health.py`, `backend/app/routers/chatgpt.py`, `backend/app/routers/web.py`, `frontend/next.config.ts` (`lines 43-47`), live commit `31c92f2` (`/auth/github`, `/auth/me`).
  - **Action:**
    > **Pre-Deploy Safeguard:** Before deploying any Phase 0 emergency hotfix to Vercel, inspect the remote `tigerkun/PATHFINDER` commit `31c92f2` (`pathfinder-web-build-fix`) diff so unmerged live commits (including `/auth/github` and `/auth/me`) are not accidentally overwritten prior to `P1-2` Git reconciliation.
    1. Remove duplicate `GET /api/v1/health` from `meta.py` (or consolidate onto `health.py`) and restore root `GET /health` liveness endpoint (`200`).
    2. Gate/disable loopback `chatgpt_callback_router` (`main.py:137`) and `/auth/callback` rewrite (`next.config.ts:43-47`) in hosted Vercel mode (`ENABLE_LOCAL_AI_PROVIDERS=false` -> `404`/`410`), and fix `GET /api/v1/config/chatgpt/models` returning `502` instead of `409` when disconnected.
    3. Contain unmerged live-branch `/auth/github` (`503`) and `/auth/me` (`401`) on `pathfinder-api-nine.vercel.app` (`31c92f2`) by inspecting/disabling or routing them cleanly until Trade-Off #3 Supabase Auth lands.
    4. Immediately disable/unmount legacy Jinja UI (`backend/app/routers/web.py` `/`, `/result`, `/static/*` where `/static/css/style.css` `404`s) from `backend/app/main.py` in production so `"Career Intelligence Engine"` / `"College Tier"` / `"Your data is never stored"` is no longer publicly served at `https://pathfinder-api-nine.vercel.app/`.
  - **Acceptance Criteria:** `GET /health` and `GET /api/v1/health` return `200` unshadowed; `/api/v1/config/chatgpt/models` returns `409` (or `410` in hosted mode) instead of `502`; API `/` no longer serves legacy Jinja HTML.

#### Phase 0 Objective Verification Gate

| Check | Command / Probe | Pass Condition |
|---|---|---|
| Local SSR sanitizer unit check | `Set-Location frontend; npx vitest run tests/html-sanitizer.test.ts` (or matching unit test) | Exit `0`, zero `jsdom` import in server build |
| Frontend prod build + header check | `Set-Location frontend; npm run build` | Exit `0`; `next.config.ts` emits CSP/XFO/XCTO/Referrer/Permissions/HSTS and no `ACAO: *` |
| Backend route access scan | `Set-Location backend; .\.venv\Scripts\python.exe scripts/audit_route_access.py` | `/config/reset` gated/disabled; sensitive routers explicitly accounted for |
| Live/Preview HTTP containment checks | `curl -i` against Preview/API for `/health`, `/api/v1/health`, `/resumes/nonexistent-id`, `/print/resumes/nonexistent-id`, `/api/v1/config/reset`, `/api/v1/metrics`, `OPTIONS /api/v1/status`, API `/` | Zero `500` on SSR resume routes, `401`/`403` on unauthenticated mutations/data, valid CORS for `pathfinder-web-ivory.vercel.app`, `200` health, no legacy Jinja HTML on API `/` |

---

### Phase 1 — Architecture Sign-Off, Root Git Reconciliation, Workspace Cleanup & Plugin/Skill Harmonization

**Goal:** Lock in owner `<HARD-GATE>` decisions, establish a clean root Git working tree, remove workspace/database clutter, harmonize cross-tool agent configs/skills, and provide a non-mutating owner runbook for `~/.`. *(Covers `AUDIT_REPORT.md` Sections `2.1`, `2.2`, `2.3`, `2.4`, `6`, `backend_plugins_audit.md` Sections `1.1–1.3`, `3.1–3.3`.)*

- **`P1-1` — Execute Owner Sign-Off Gate (`<HARD-GATE>`) & Record ADRs**
  - **Files:** `docs/adr/NNNN-*.md` (using `docs/adr/` template).
  - **Action:** Review and record explicit owner sign-offs for all 8 Trade-Offs (Section 3.1–3.8) and all 7 checklist items (Section 3.9). Write accepted ADRs for: (1) Hosted AI + gated local mode, (2) SQLAlchemy persistence unification, (3) Supabase Auth + `owner_id` + admin boundary, (4) `Resume-Matcher/` decoupling & branding, (5) Root Git + Vercel topology + Jinja retirement, (6) Evidence-based readiness rubric replacing IQ/fabricated metrics.
  - **Acceptance Criteria:** All 7 Sign-Off boxes signed; accepted ADRs committed in `docs/adr/`.

- **`P1-2` — Reconcile Root `.git` with `tigerkun/PATHFINDER` & Isolate `Resume-Matcher/.git`**
  - **Files/Dirs:** `PATHFINDER/.git`, `.gitignore`, `Resume-Matcher/`.
  - **Action:** Inspect remote `https://github.com/tigerkun/PATHFINDER` (`main` and `pathfinder-web-build-fix`, including live commit `31c92f2` containing `/auth/github` & `/auth/me`). Initialize/connect root Git on a clean reconciliation branch (`reconcile/local-workspace`) preserving remote history without overwriting `main` or merging nested `Resume-Matcher/.git`. Ensure `.gitignore` ignores `Resume-Matcher/` (or tracks only an explicit attribution/subproject boundary), `*.db`, `*.db-shm`, `*.db-wal`, `.env`, `backend/.venv/`, `frontend/.next/`.
  - **Acceptance Criteria:** `git -C C:\Users\tejas\OneDrive\Desktop\PATHFINDER rev-parse --is-inside-work-tree` returns `true`; `Resume-Matcher/` remains isolated from Pathfinder builds, diffs, and CI; diff against `31c92f2` is documented.

- **`P1-3` — Clean Root & Backend Filesystem Clutter & Consolidate Local Databases**
  - **Files/Dirs:** `PATHFINDER/static/`, `PATHFINDER/templates/`, `PATHFINDER/jobs.db`, `backend/jobs.db`, `backend/data/resume_matcher.db*`, `backend/venv/`, `backend/.pytest-temp-ce54ae27f8034f3c93944fa2f0e6fcff/`, root `CLAUDE_CODE_*`, `AI_ENGINEERING_*`, `COMPETITOR_*`, `PROJECT_DNA.md`, `FRONTEND_ROADMAP.md`, `docs/coordination/{*.log,*_PID.txt,CODEX_FINAL.md,Start-CodexWorker.ps1}`.
  - **Action:**
    1. Back up `PATHFINDER/jobs.db`, `backend/jobs.db`, and `backend/data/resume_matcher.db` to an external/archived backup directory before removal.
    2. Delete empty `PATHFINDER/static/` and `PATHFINDER/templates/`, broken `backend/venv/` (retaining `backend/.venv/` Python 3.12.10), leftover `backend/.pytest-temp-ce54ae27f8034f3c93944fa2f0e6fcff/`, and duplicate `PATHFINDER/jobs.db` (keep single canonical local DB under `backend/data/pathfinder.db` after Phase 2 migration).
    3. Archive/move root research & handoff clutter (`CLAUDE_CODE_*`, `AI_ENGINEERING_*`, `COMPETITOR_*`, `PROJECT_DNA.md`, `FRONTEND_ROADMAP.md`) into `docs/archive/` with explicit `HISTORICAL / SUPERSEDED` banners; remove runtime worker logs/PIDs/0-byte `CODEX_FINAL.md` and parameterize or archive `Start-CodexWorker.ps1` (removing hardcoded `0.180.0-x86_64-pc-windows-msvc` / `gpt-6-luna`).
  - **Acceptance Criteria:** Root directory contains only clean project folders and canonical docs; `backend/venv/` and pytest temp dirs gone; zero duplicate `jobs.db` files.

- **`P1-4` — Harmonize Repo-Level Agent Instructions, Plugins, Skills & Configs**
  - **Files:** `AGENTS.md` (`lines 63-72`), `PREREQUISITES.md` (`lines 48-58, 75, 125-145`), `.claude/settings.local.json` (`lines 1-9`), `Resume-Matcher/.claude/` isolation, `frontend/AGENTS.md` (`lines 1-17`), `frontend/CLAUDE.md` (`lines 17-25`), `.cursor/plans/scalable_backend_mvp_75a09d5c.plan.md`.
  - **Action:**
    1. Update root `AGENTS.md`: remove or inline `pathfinder-project` / `frontend-skill` guidance so Claude, Gemini, and `.agents` agents do not search missing `~/.codex/skills/` paths; document Baseline browser policy (`modern-web-guidance` Step 1–2 mandate).
    2. Scrub broken `"AGENTS.md and its RTK reference"` / `C:\Users\tejas\.codex\...` references in archived handoffs / `docs/coordination/CODEX_OVERNIGHT_WORKER.md`.
    3. Rewrite `PREREQUISITES.md`: remove non-existent `Tinyfish`/`GSC Wizard` runtime claims, separate assistant-side MCP plugins from runtime env vars (`FIRECRAWL_API_KEY`, `ADZUNA_*`, `JOOBLE_*`), update Vercel deployment status (`pathfinder-web-ivory.vercel.app` & `pathfinder-api-nine.vercel.app`), and resolve contradictions at lines `54`, `75`, `125`, `130`, `131`.
    4. Clean `.claude/settings.local.json`: remove Unix `Bash(echo "EXIT=$?")` / `Bash(npx vitest *)` rules and Claude-only plugin assumptions from shared repo config.
    5. Exclude/ignore `Resume-Matcher/.claude/` in root agent configs so `apps/backend` + `{"provider":"agent"}` instructions never leak into Pathfinder sessions.
    6. Update `frontend/CLAUDE.md` to document all 14+ routes (adding `/opportunities`, `/companies`, `/readiness`, `/roadmaps`, `/weekly-plan`) and `modern-web-guidance` Baseline browser policy; verify `frontend/AGENTS.md` Next.js `agentUpgrade` note aligns with pinned Next.js.
    7. Mark `.cursor/plans/scalable_backend_mvp_75a09d5c.plan.md` as `SUPERSEDED (Firebase-First plan not adopted)` or move to `docs/archive/`.
  - **Acceptance Criteria:** Zero broken skill/RTK path mandates in active `AGENTS.md`/`CLAUDE.md`; `PREREQUISITES.md` 100% consistent with code and live Vercel deployments; `.claude/settings.local.json` Windows PowerShell-safe.

- **`P1-5` — Non-Mutating User-Level Hygiene Runbook (Owner-Executed Outside Repo)**
  - **Scope (Manual Owner Steps Only — Never Executed by Repo Agents):**
    1. **CRITICAL Security Rotation (`C:\Users\tejas\.codex\config.toml`):** Rotate/revoke the exposed bearer token in `[model_providers.shellshock.http_headers]`, remove plaintext secrets from `config.toml` (use env var reference), replace hardcoded `OpenAI.Codex_26.1218.6710.0_x64__2p2nqsd0c76g0` path for `mcp_servers.node_repl`, and review `windows.sandbox` setting.
    2. **Prune Stale Destructive Grants (`C:\Users\tejas\.gemini\config\config.json`):** Remove `c:\Users\tejas\Downloads\part-2 of pathfinder` entries from `userSettings.globalPermissionGrants.allow` (`Remove-Item`, `pip install`, etc.).
    3. **Deduplicate & Trim Plugins/Skills:** Consolidate `superpowers` across `~/.claude`, `~/.gemini`, and `~/.codex`/`.agents` symlink; unify `caveman` enablement between `.agents/skills` and `.claude/plugins/marketplaces/caveman`; prune unrelated packs (`ddd-*`, `ddd4j-*`, `tui-*`, `react-native*`, `redux` in `.agents/.skill-lock.json`; `android-cli-plugin`, `auth0`, `chemistry`, `flutter`, `genomics`, `scandit-sdk`, `science-overview`, `scientific-literature`, `structural-biology`, `railway` in `.gemini/config/config.json`) if unneeded for active work.
  - **Acceptance Criteria:** Owner confirms bearer token rotated/removed from `~/.codex/config.toml` and stale `~/.gemini` grants cleared.

#### Phase 1 Objective Verification Gate

| Check | Command / Evidence | Pass Condition |
|---|---|---|
| Root Git tree initialized | `git -C C:\Users\tejas\OneDrive\Desktop\PATHFINDER rev-parse --is-inside-work-tree` | Returns `true`; `Resume-Matcher/` untracked/excluded |
| Workspace clutter removed | `Test-Path backend\venv; Test-Path static; Test-Path templates; Test-Path jobs.db` | All `False` (post backup); single `backend\.venv` Python 3.12.10 active |
| Route access baseline | `Set-Location backend; .\.venv\Scripts\python.exe scripts/audit_route_access.py` | Clean baseline count recorded matching ADR/Sign-Off 3 |
| ADRs & Hard-Gate Sign-Off | Inspect `docs/adr/` and Section 3.9 | All 7 checklist items signed; accepted ADRs present |
| CodeRabbit CLI Gate (Phase 1 Exit) | `"<abs-path>\coderabbit.exe" auth status --agent` -> secret scan -> `review --agent --uncommitted` | `authenticated: true`; `0` secrets; `0` unresolved `critical`/`major` findings |

---

### Phase 2 — Backend Core, Auth/Ownership Boundary, Persistence Unification, Legacy Jinja Retirement, Latency & AI/Integration Fixes

**Goal:** Deliver a secure, owner-isolated, unified SQLAlchemy/Postgres backend with working FastAPI `lifespan`, hosted operator-managed AI, truthful readiness/GitHub metrics, low cold-start/warm latency, and clean Pathfinder branding. *(Covers `AUDIT_REPORT.md` Sections `1.2`, `1.4`, `1.5`, `4.1–4.5`.)*

- **`P2-1` — FastAPI Lifespan, Exception Handlers, Event Loop & App Metadata (`backend/app/main.py`)**
  - **Files:** `backend/app/main.py` (`lines 66-103, 122, 137`), `backend/app/services/queue_worker.py` (`line 163`), `backend/app/routers/resumes.py` (`line 976, 2916-2917`), `backend/app/pdf.py`.
  - **Action:**
    1. Add FastAPI `@asynccontextmanager async def lifespan(app: FastAPI)`: run idempotent migrations (`migrate()`, `migrate_legacy_keys()`), start `queue_manager.start()` on startup; drain `drain_processing_cleanup_tasks()`, call `close_pdf_renderer()`, stop `queue_manager`, and close DB connections on shutdown.
    2. Register `@app.exception_handler(DatabaseBusyError)` returning retryable HTTP `503` with `Retry-After`.
    3. Restore `WindowsProactorEventLoopPolicy` guard on Windows for Playwright Chromium PDF subprocesses.
    4. Update `FastAPI(title="Pathfinder API", ...)` (`line 90`) and fix inaccurate comment `# Resume-Matcher routers` (`line 122`).
    5. Defer import-time `RuntimeError` aborts (`main.py:66-88`) into startup lifespan / explicit config validation helpers so tests and scripts can import `app.main` cleanly.
  - **Acceptance Criteria:** Queue items transition from `pending` -> `processing` -> `completed`/`failed`; DB lock contention returns `503`; Playwright PDF rendering succeeds on Windows; `app.main` imports without side-effect crashes.

- **`P2-2` — Supabase Auth JWT, Per-User `owner_id` Isolation, Admin Boundary & Rate-Limiter/Memory Leak Fixes**
  - **Files:** `backend/app/core/security.py` (`lines 26, 50-56`), `backend/app/models.py`, `backend/app/database.py`, `backend/app/routers/{resumes,jobs,applications,enrichment,writing,resume_wizard,ats,companies,opportunities,config,meta,prediction,analytics,integrations}.py`, `backend/app/core/rate_limiter.py` (`lines 20-61`), `backend/app/core/middleware.py` (`lines 29-32`), `backend/app/services/job_application_service.py` (`lines 23, 47`), `backend/app/config.py` (`lines 324-325`), `backend/app/core/config.py`, `backend/scripts/configure_local_supabase.py` (`lines 11-12`), `backend/app/services/job_sources/market.py` (`line 115`).
  - **Action:**
    1. Implement server-side Supabase Auth JWT verification (`signature`, `iss`, `aud`, `exp`, `sub`) reading `Authorization: Bearer` (forwarded from Next.js `__Host-` / `HttpOnly` proxy cookie session), removing shared `require_api_key` as user identity and removing `?api_key=` query-param extraction (`core/security.py:50-56`).
    2. Add `owner_id` column + indexes + Supabase RLS policies across user tables (`Resume`, `Job`, `Application`, `Improvement`, `TailoringPreview`, `QueueItem`, readiness/profile records, dossier records) and enforce `owner_id == current_user.id` in every CRUD/read query (returning `404`/`403` on cross-account access).
    3. Restrict `/api/v1/metrics`, `/api/v1/config/api-keys*`, `/api/v1/config/llm-api-key` writes to explicit server-side admin auth (`ADMIN_TOKEN`/admin role) or local-dev mode (`ENABLE_LOCAL_AI_PROVIDERS=true`), keep `POST /api/v1/config/reset` disabled in production (`403`), and add SSRF URL validation (reject private/link-local/loopback IPs and non-HTTPS schemes) on `api_base` for `PUT /config/llm-api-key` & `POST /config/llm-test`.
    4. Retire live-branch `/auth/github` (`503`) and `/auth/me` (`401`) drift in favor of Supabase Auth.
    5. Fix unbounded leaks: evict expired/empty `client_id` keys in `MemoryRateLimiter` (`core/rate_limiter.py:20-43`); make `RedisRateLimiter.check` (`lines 55-61`) atomic using a Redis Lua script / `INCR`+`EXPIRE` pipeline; cap `observability_middleware` `runtime_metrics["usage_daily"]` (`core/middleware.py:29-32`) to rolling 30 days; clean up finished `asyncio.Task` entries via `task.add_done_callback` / `finally` in `JobApplicationService._tasks` (`job_application_service.py:23,47`).
    6. Delete dead `backend/app/core/config.py`, remove duplicate `gemini_api_key: str = ""` (`config.py:324-325`), remove hardcoded `PROJECT_REF`/`POOLER_HOST` from `scripts/configure_local_supabase.py:11-12` (read from env), and sanitize Jooble exceptions/logs so `api_key` (`market.py:115`) is never leaked in URLs/tracebacks.
  - **Acceptance Criteria:** `audit_route_access.py` + route tests confirm `401` on missing/expired/wrong-audience tokens, `403`/`404` on cross-user access, `403` on prod `/config/reset`, zero `?api_key=` acceptance, atomic Redis rate limiting, and bounded memory metrics/tasks.

- **`P2-3` — Persistence Unification & Legacy Jinja UI Retirement**
  - **Files:** `backend/app/core/state.py` (`lines 45-47`), `backend/app/database.py`, `backend/app/db_engine.py`, `backend/app/repositories/*`, `backend/app/routers/{prediction,analytics,integrations}.py`, `backend/app/routers/web.py`, `backend/templates/{index,result}.html`, `backend/static/`, `backend/firestore.indexes.json`, `backend/frontend-sdk/`, `backend/scripts/{seed_demo_data,cleanup_old_data}.py`, `backend/requirements.in`.
  - **Action:**
    1. Unify all persistence onto `backend/app/database.py` (SQLite locally at `data/pathfinder.db`, Supabase PostgreSQL via `DATABASE_URL` in production) with idempotent additive migrations (`backend/app/migrations/`).
    2. Replace `SupabasePredictionRepository` async/sync mismatch (`prediction.py:59,293,322`, `analytics.py:18`, `job_application_service.py:72`) and `InMemoryPredictionRepository` data loss (`state.py:45-47`) with unified SQLAlchemy-backed `Job` and `Prediction` repositories; delete `FirestoreJobRepository`, `FirestorePredictionRepository`, and `backend/firestore.indexes.json`.
    3. Fix `/api/v1/integrations/status` (`integrations.py`) so it reads active `db_engine` dialect (`sqlite` vs `postgresql`) instead of hardcoding `"Current app data still uses local SQLite."`.
    4. **Retire legacy Jinja UI:** Remove `web.py` (`/`, `/result`), `backend/templates/`, and `backend/static/` from `backend/app/main.py` and the codebase (replacing API `/` with a minimal JSON descriptor `{ "service": "pathfinder-api", "status": "ok" }` or `404`/`307`).
    5. Fix `seed_demo_data.py` & `cleanup_old_data.py` to target the unified SQLAlchemy store; remove deprecated `google-generativeai==0.8.6` and `tinydb>=4.9.0` (post-migration) from `requirements.in`/`requirements.txt`; delete or regenerate `backend/frontend-sdk/` cleanly from live OpenAPI.
    6. **Cold-start & Latency Optimization:** Configure SQLAlchemy connection pooling for serverless Supabase transaction pooler (`pool_pre_ping=True`, `pool_size`/`max_overflow` tuned for Vercel functions, `statement_cache_size=0` if pgBouncer), lazy-load heavy PDF/AI imports only when invoked, and optimize `GET /api/v1/resumes/list` to query lightweight column projections without full content blobs so warm responses stay `<1.5s` and proxied calls never hit the `8.06s` timeout.
  - **Acceptance Criteria:** Zero `TypeError: object of type 'coroutine' has no len()`, zero `InMemoryPredictionRepository` restart data loss, zero Jinja HTML served on API `/`, `/api/v1/integrations/status` accurately reports Postgres in prod, `/api/v1/resumes/list` responds cleanly under `<3s`.

- **`P2-4` — AI Stack Consolidation, Truthful Metrics & Surface Backend Fixes**
  - **Files:** `backend/services/ai_service.py` (`lines 42-53, 107-117`), `backend/app/services/ai_provider.py` (`lines 19-44`), `backend/app/llm.py`, `backend/app/config.py` (`line 317`), `backend/app/claude_cli.py`, `backend/app/domain/prediction.py` (`lines 10-86`), `backend/services/github_service.py` (`lines 165-221`), `backend/app/services/project_evidence.py` (`lines 14-16, 102-105`), `backend/app/routers/{opportunities,companies,resumes}.py`, `backend/app/services/job_sources/market.py` (`lines 87, 115, 121`), `backend/app/services/company_evidence_groups.py` (`line 9`), `backend/app/services/job_application_service.py`.
  - **Action:**
    1. **AI Consolidation & Operator Quotas:** Remove legacy `backend/services/ai_service.py` (`google-generativeai`); standardize on `backend/app/llm.py` (`LiteLLM` / `google-genai`) with operator-managed default model (`Settings`, replacing unverified `"gpt-5-nano-2025-08-07"`), server-side per-user quota/budget enforcement (`ai_budget.py`), `ENABLE_LOCAL_AI_PROVIDERS=false` gating `claude_cli`/`agent`/`ollama`/`chatgpt`, and structured HTTP `503` responses with clear retry/limit details when AI is unavailable or quota-capped.
    2. **Fix GitHub Crash & Retire Fabricated Metrics:** Fix `GitHubService.fetch_all` vs `PathfinderScorer.calculate_iq` (`AttributeError: 'list' object has no attribute 'items'` at `prediction.py:29-46`). Retire `"innovation_quotient"` (`IQ`), `+15%` simulated `prediction_delta`, and `AIReport` invented `indian_salary`/`match_pct`/`profile_score`/`top_companies`, routing assessment through the versioned evidence-based `readiness` rubric.
    3. **GitHub Evidence Efficiency (`project_evidence.py`):** Pass `GITHUB_TOKEN` (from `Settings`) on REST calls to eliminate 60 req/hr unauthenticated `429`/`403` failures; convert `_public_cache` to a bounded TTL + LRU cache (`cachetools.TTLCache` or `OrderedDict` with active expiry pruning); unify shared GitHub client logic with `github_service.py`; fix language percentage rounding (largest-remainder method or `>=0.1%` threshold so languages sum to `100%` without `0%` / `NaN%` artifacts).
    4. **Opportunities & Market Adapters (`opportunities.py`, `market.py`):** Apply keyword and location post-filtering consistently to `market_results` (`adzuna`, `jooble`); raise `adzuna` `description_excerpt` limit from `150` chars to `700+` (matching Jooble) so pasted/handed-off listings pass tailoring checks; refine `market_provider="auto"` fallback to return clear provider-specific error codes (`source_not_configured`, `rate_limited`, `country_mismatch`) and fall back when results are empty/errored.
    5. **Company Research (`companies.py`, `company_evidence_groups.py`):** Remove duplicate `work culture|work culture` regex (`company_evidence_groups.py:9`); require caller auth, per-user credit/quota check, TTL caching, company-identity disambiguation (canonical name/domain check), and durable sourced dossier records (`owner_id`/source date/URL/refresh policy).
    6. **Tracker Naming & Tailor Replay Fix:** Rename `JobApplicationService` (`job_application_service.py`) -> `PredictionJobService` to remove tracker naming collision; make `improve_resume_confirm_endpoint` (`resumes.py` replay path lines `1896–1904` vs normal confirm `2018–2025`, noting `2064–2071` in `AUDIT_REPORT.md`) skip `_auto_create_tracker_application` when replaying an already-claimed preview (`if claim.response is not None`) and log/handle failures explicitly instead of silent `except Exception`.
  - **Acceptance Criteria:** Zero `AttributeError` on real GitHub profiles with languages; zero fabricated IQ/salary strings; `GITHUB_TOKEN` sent on REST lookups; Adzuna excerpts `>= 50` chars; `improve_resume_confirm_endpoint` replay idempotent.

- **`P2-5` — Backend `Resume-Matcher` Branding & Identifier Cleanup**
  - **Files:** `backend/app/chatgpt_auth.py:55`, `backend/app/routers/chatgpt.py:43`, `backend/app/llm.py:1094`, `backend/app/mcp_server/{server.py:20,70-71, cli.py:23-24,109,118-119}`, `backend/app/config.py:488`, `backend/app/crypto.py:147`, `backend/app/claude_cli.py:1,165`, `backend/app/database.py:1,133`, `backend/app/models.py:1`, `backend/app/db_engine.py:27`, `backend/app/prompts/writing.py:3`, `backend/app/schemas/models.py:1130`.
  - **Action:** Replace user-facing/protocol `"Resume Matcher"` strings with `"Pathfinder"`, rename MCP server/CLI identifiers (`"pathfinder"`), update default SQLite path to `data/pathfinder.db` (with automatic detection/migration of legacy `data/resume_matcher.db`), update docstrings/temp prefixes (`pf-system-`), and update `crypto.py:147` HMAC domain separation to `b"pathfinder:keyed-digest:"` **with dual-read fallback** against `b"resume-matcher:keyed-digest:"` so existing encrypted credentials remain readable until rotated.
  - **Acceptance Criteria:** Zero user-facing `"Resume Matcher"` strings emitted by backend responses/MCP/OAuth; existing encrypted keys decrypt cleanly via fallback.

#### Phase 2 Objective Verification Gate

| Check | Command / Probe | Pass Condition |
|---|---|---|
| Backend isolated `pytest` (SQLite) | `Set-Location backend; .\.venv\Scripts\python.exe -m pytest -p no:cacheprovider -v -ra --tb=short` | Exit `0`, **0 failed, 0 skipped, 0 project/`pytest-asyncio`/coroutine warnings** |
| Backend Postgres/Supabase parity test | Run integration/repo tests with test Postgres / mocked `Supabase` fixtures | Exit `0`, **0 async/coroutine `TypeError`s** |
| Route access & ownership audit | `Set-Location backend; .\.venv\Scripts\python.exe scripts/audit_route_access.py` & `pytest tests/test_route_access_audit.py -q` | Exit `0`; every non-public route enforces JWT + `owner_id` or explicit admin check |
| Legacy Jinja & branding grep | Search `backend/app/` for `"Resume Matcher"` / `"College Tier"` / `web.router` | Zero user-facing upstream branding or legacy Jinja template routes mounted |
| CodeRabbit CLI Gate (Phase 2 Exit) | `"<abs-path>\coderabbit.exe" review --agent --dir backend` | `authenticated: true`, `0` secrets, `0` unresolved `critical`/`major` findings |

---

### Phase 3 — Frontend Shell, Accessibility, Modern Web Platform, Branding & Surface-by-Surface Remediation

**Goal:** Deliver a unified, accessible, WCAG 2.2 + `modern-web-guidance` compliant Pathfinder frontend with zero `Resume-Matcher` branding, zero personal API key gates, offline resilience, and complete remediation across all 9 surface groups. *(Covers `AUDIT_REPORT.md` Sections `1.1`, `1.4`, `1.5`, `2.3`, `3.1–3.10`, `frontend_audit.md` Sections `1–12`.)*

> **Pre-Edit Requirement:** Run `npx -y modern-web-guidance@latest search/retrieve` (Section 4.1) before modifying any UI/CSS/component files.

#### 3A. Shell, Landmarks, A11y, Typography, Motion & Infrastructure (`P3-1` – `P3-3`)

- **`P3-1` — Unified Navigation Shell, Landmarks, Metadata, Print Shell & Static Assets**
  - **Files:** `frontend/app/(default)/layout.tsx` (`lines 9-26`), `frontend/app/layout.tsx` (`line 29`), `frontend/app/(default)/{opportunities,companies,readiness,weekly-plan}/page.tsx`, `frontend/app/print/{resumes,cover-letter}/[id]/page.tsx`, `frontend/app/(default)/resumes/page.tsx` (new), `frontend/public/{favicon.ico,robots.txt}` or `app/{icon.*,robots.ts,sitemap.ts}`, `frontend/components/mascot/pathfinder-mascot.tsx`.
  - **Action:**
    1. Implement shared `<header>` + `<nav aria-label="Primary">` + skip link `<a href="#content">` in `app/(default)/layout.tsx` using a single `<ul>` tree switching between wide inline (`ResizeObserver` `scrollWidth <= clientWidth`) and narrow native `popover="auto"` + `popovertarget` (with conditional `@oddbird/popover-polyfill`), highlighting active routes via `aria-current="page"` (`Dashboard`, `Opportunities`, `Companies`, `Readiness`, `Roadmaps`, `Weekly Plan`, `Tailor`, `Tracker`, `Queue`, `Settings`), and remove isolated `Back to Dashboard` dead-end navigation.
    2. Keep **one** `<main id="content">` in `app/(default)/layout.tsx`; remove duplicate `<main>` tags from `/opportunities`, `/companies`, `/readiness`, and `/weekly-plan`.
    3. Resolve SSR `<html lang={resolvedLocale}>` cleanly on the server (`app/layout.tsx:29`) and add unique, front-loaded `<title>` metadata per route.
    4. Wrap `app/print/` routes in styled error boundaries / clean print unavailable states (`data-print-error`).
    5. Add `/favicon.ico` (`app/icon.svg` / `public/favicon.ico`), `app/robots.ts` (`/robots.txt`), `app/sitemap.ts` (`/sitemap.xml`), and `app/(default)/resumes/page.tsx` (index listing user resumes or redirecting cleanly to `/dashboard` so `GET /resumes` never `404`s).
    6. Upgrade `PathfinderMascot` into a consistent, state-aware workspace companion across onboarding, empty, loading, error, and offline states (keeping decorative instances `aria-hidden="true"` and interactive/informative instances properly labeled).
  - **Acceptance Criteria:** Single `<main>`, zero `404`s on `/favicon.ico`/`/robots.txt`/`/sitemap.xml`/`/resumes`, SSR `<html lang>` matches active locale, responsive nav works at `375x812` and `1280x800` via keyboard & pointer.

- **`P3-2` — Typography, CSS Cleanup, Swiss Guard Fixes & Motion/Effects Hardening**
  - **Files:** `frontend/app/layout.tsx` (`lines 2-13`), `frontend/app/(default)/css/globals.css` (`lines 7-15, 73-74, 368`), `frontend/components/readiness/{market-snapshot.tsx:33,46,55, personal-roadmap.tsx:19}`, `frontend/package.json`, `frontend/next.config.ts` (`lines 21-24`, `turbopack.resolveAlias` with `+43 KB gzip` LazyMotion tree-shaking rationale), `frontend/scripts/first-load-report.mjs`, `frontend/components/effects/{block-dissolve-provider.tsx:59-64, gl-canvas.tsx:113, pixel-beams.tsx}`.
  - **Action:**
    1. Align `app/layout.tsx` font imports (`@fontsource/lato`, `@fontsource-variable/raleway`, or Space Grotesk + true monospace font) with `globals.css` `--font-sans` and `--font-mono` tokens so no loaded font goes unused and `--font-mono` maps to an actual monospace font; relocate `.opportunity-result-card:focus-within` (`globals.css:368`) out of `.journey-*` into opportunity component CSS.
    2. Fix the **4 Swiss Guard `[spacing]` violations**: replace `p-5` -> `p-4` or `p-6` and `pl-5` -> `pl-4` or `pl-6` in `market-snapshot.tsx` (lines `33`, `46`, `55`) and `personal-roadmap.tsx` (line `19`).
    3. Consolidate onto `motion` (`motion/react` `m`, matching `scripts/swiss-guard.mjs:113`), uninstall `framer-motion` from `frontend/package.json`, remove `turbopack.resolveAlias` (`next.config.ts:21-24`), configure `optimizePackageImports: ['motion']`, and run `npm run report:first-load` (`scripts/first-load-report.mjs`) before and after removal to verify the `+43 KB gzip` LazyMotion tree-shaking budget does not regress.
    4. Harden `BlockDissolveProvider.start()` (`lines 59-64`) to check `prefers-reduced-motion` and `effectsEnabled` directly; memoize `tokens`/`profiles` passed to `GLCanvas` (`line 113`); gate animations with `@media (prefers-reduced-motion: no-preference)`; add a visible WCAG 2.2.2 pause/stop control for persistent background canvas animations (`GLCanvas`/`PixelBeams`); migrate `components/ui/dialog.tsx` to native `<dialog>` + `showModal()` preserving `dismissible={false}` and exit animations (Section 4.1.4).
  - **Acceptance Criteria:** `node scripts/swiss-guard.mjs` outputs **0 hits** (`allowlist = {}`); `framer-motion` and `turbopack.resolveAlias` removed with verified `npm run report:first-load` (`scripts/first-load-report.mjs`) bundle comparison; `GLCanvas` never re-inits on unrelated re-renders; `prefers-reduced-motion: reduce` disables dissolve transitions immediately.

- **`P3-3` — Remove Dead `@upstash/redis`, Unify API Client, Reduce Polling & Add Global Offline State**
  - **Files:** `frontend/lib/redis.ts`, `frontend/package.json` (`line 36`), `frontend/.env.sample` (`lines 27-29`), `frontend/lib/api/{index.ts, client.ts, company-research.ts, readiness.ts, project-evidence.ts, resume.ts, ...}`, `frontend/lib/context/status-cache.tsx` (`PROVIDER_CHECK_INTERVAL`), `frontend/next.config.ts` (`proxyTimeout`), `frontend/lib/utils/safe-storage.ts` (new).
  - **Action:**
    1. Delete unused `frontend/lib/redis.ts`, uninstall `@upstash/redis`, and remove `UPSTASH_REDIS_REST_*` from `frontend/.env.sample`.
    2. Export all Pathfinder API modules cleanly from `lib/api/index.ts`; set `credentials: 'include'` consistently in `apiFetch` (`lib/api/client.ts`); standardize FastAPI `detail` / `error.message` parsing across all `lib/api/*.ts` clients (fixing `company-research.ts`, `readiness.ts`, `project-evidence.ts`, `resume.ts`).
    3. Eliminate `StatusCacheProvider` 10-second `/api/v1/config/llm-api-key` polling (`PROVIDER_CHECK_INTERVAL = 10_000`) — fetch status on mount/auth change/explicit mutation and visibility-gated stale revalidate (`>= 5 min` or SSE/event-driven) so open pages do not hammer serverless functions; align `NEXT_PUBLIC_REQUEST_TIMEOUT_MS` & `next.config.ts` proxy deadlines with backend SLOs.
    4. Implement a shared `safeStorage` wrapper for all `localStorage`/`sessionStorage` reads/writes across `dashboard`, `queue`, `tailor`, `resumes/[id]`, `resume-wizard-page`, `roadmaps`, `weekly-plan`.
    5. Add a global network-offline detector (`navigator.onLine` + `online`/`offline` events + API network-error boundary) surfacing a clear non-blocking offline banner and retry action across all pages (`PATHFINDER_CONTEXT.md`).
  - **Acceptance Criteria:** Zero `@upstash/redis` references; zero `10s` polling intervals; all `localStorage` calls guarded; offline banner appears cleanly when network drops.

#### 3B. Complete `Resume-Matcher` De-Branding & Localization Parity (`P3-4`)

- **`P3-4` — Remove All Frontend `Resume-Matcher` Branding & Fix Locale Parity**
  - **Files:** `frontend/package.json:2`, `frontend/.env.sample:1`, `frontend/lib/config/version.ts:3-5`, `frontend/lib/constants/community-links.ts:6-10`, `frontend/components/settings/{community.tsx, subscription-risk-dialog.tsx:22}`, `frontend/components/home/swiss-grid.tsx:77`, `frontend/components/builder/resume-builder.tsx:2131`, `frontend/components/builder/forms/projects-form.tsx:122`, `frontend/public/logo.svg`, `frontend/lib/context/{effects-context.tsx:5, language-context.tsx:11-12}`, `frontend/i18n/config.ts:19-27`, `frontend/messages/{en,es,fr,ja,ko,pt-BR,zh}.json`.
  - **Action:**
    1. Rename `package.json` `"name": "pathfinder-web"`, update `.env.sample`, set `APP_NAME = 'Pathfinder'` in `lib/config/version.ts:3`, remove `CommunityLinks` from `swiss-grid.tsx:77` and `resume-builder.tsx:2131`, delete `SettingsSupportStrip` dead stub (`community.tsx`) and `AGENT_SETUP_URL` (`subscription-risk-dialog.tsx:22` / `settings/page.tsx:1030`), and move required upstream MIT attribution cleanly into an About/Open-Source Notice block.
    2. Replace `frontend/public/logo.svg` with an original Pathfinder SVG logo; update `projects-form.tsx:122` placeholder from `"Resume Matcher"` to a Pathfinder/career project example.
    3. Rename storage keys (`pathfinder_effects`, `pathfinder_content_language`, `pathfinder_ui_language`) with one-time read fallback from `resume_matcher_*`.
    4. Update **all 20 leaked keys** in every one of the 7 `messages/*.json` catalogs:
       - `community.follow`, `community.settingsPrompt`
       - `builder.forms.projects.placeholders.projectName`
       - `settings.llmConfiguration.claudeCliWarning`, `settings.llmConfiguration.agentNote`
       - `settings.chatgpt.revocationUnconfirmed`, `settings.chatgpt.sameMachineOnly`
       - `settings.subscriptionRisk.claudeCli.risk`, `settings.subscriptionRisk.mcpBody`
       - `resumeWizard.entry.upload.description`
       - All 10 `agentPrompt.*` keys
       - Plus remove/replace dead keys (`home.brandLine1: "Resume"`, `home.brandLine2: "Matcher"`, `home.docs: "Docs"`).
    5. Translate the **10 untranslated English keys in `es.json`** and **14 untranslated English keys in `fr.json`**; add missing `weeklyPlan.reviewTitle` and `weeklyPlan.reviewReason` across all 7 locales; replace `'en': '🇺🇸'` in `i18n/config.ts:20` with `'🌐'` or clean language badge (`EN`) suited for Indian/global users.
  - **Acceptance Criteria:** Case-insensitive grep across `frontend/` (`excluding Resume-Matcher/`) finds **0** user-facing `Resume Matcher` / `@srbhr` / `dsc.gg/resume-matcher` strings (except formal MIT attribution notice); all 7 `messages/*.json` files share identical key schemas with 0 English placeholders in `es.json`/`fr.json`.

#### 3C. Surface-by-Surface Remediation — All 9 Surface Groups (`P3-5` – `P3-13`)

- **`P3-5` — Root `/` & Dashboard (`/dashboard`)**
  - **Files:** `frontend/app/(default)/page.tsx`, `frontend/components/home/hero.tsx` (`lines 15-19, 102-118`), `frontend/app/(default)/dashboard/page.tsx` (`lines 107, 114, 171, 256, 342-348, 501-569, 790-813, 868`), `frontend/components/dashboard/dashboard-workspace-guide.tsx` (`lines 41-60`), `frontend/components/workspace-onboarding/workspace-onboarding.tsx` (`lines 36, 90`).
  - **Action:** Remove mandatory API key gate blocking `Initialize Master Resume` and `Create Resume` `+` (replace with hosted AI availability status); expand `/` hero/journey to showcase the full Pathfinder workflow + language selector; fix `DashboardWorkspaceGuide` so `processingStatus` resolves cleanly when `resolvedMasterId` is null, compute real `readiness`/`tailor`/`tracker` step statuses from workspace data, replace raw `<a href>` with `<Link>`, and localize `"of"`; remove `window.focus` `Checking...` flash (`lines 342-348`); add `Retry` and `Delete` actions to `otherMasters` tiles; wrap all 10 `localStorage` calls in `safeStorage`.
  - **Acceptance Criteria:** First-time visitor sees onboarding guide and can initialize/build a master resume without configuring API keys; tab focus does not flash `Checking...`.

- **`P3-6` — Opportunities (`/opportunities`)**
  - **Files:** `frontend/app/(default)/opportunities/page.tsx` (`lines 99-126, 269, 290`), `frontend/components/opportunities/{opportunity-search-form.tsx:126,144, opportunity-results.tsx:83, opportunity-card.tsx}`, `frontend/lib/utils/opportunity-tailor-handoff.ts` (`lines 44, 66`).
  - **Action:** Render `#opportunity-keywords-hint` and `#opportunity-location-hint` elements (or remove orphaned `aria-describedby`) and add explicit `<label for>` + `id` + `name` fixing all 3 form a11y issues; display specific backend/provider validation errors instead of `"Could not reach any board. Check the tokens and try again."` for Adzuna/Jooble; include aggregator listings in `MarketSkillSignals` (or scope label accurately) and fix empty-state copy; guard `new Date(result.checked_at)`; add paste-URL / paste-text job import with confirmation + direct `"Save to Tracker"` and `"Hide"` actions on `OpportunityCard`; fix `validJob` in `opportunity-tailor-handoff.ts:44,66` to accept aggregator `board_token` characters (`:`, `.`, spaces) and `http:`/`https:` URLs cleanly.
  - **Acceptance Criteria:** `0` console a11y issues on `/opportunities`; Adzuna/Jooble `"Continue to tailoring"` handoff succeeds; direct `"Save to Tracker"` and paste-URL/text import work end-to-end.

- **`P3-7` — Companies (`/companies`)**
  - **Files:** `frontend/app/(default)/companies/page.tsx` (`lines 159-162, 175`), `frontend/components/company-evidence/{company-evidence-overview.tsx:97,118-137, company-evidence.tsx:33,86,95-96}`, `frontend/lib/api/company-research.ts` (`lines 32-36`), `frontend/lib/data/public-board-registry.ts`.
  - **Action:** Fix JSX `0` leak (`{Boolean(limitations?.length) && ...}`); stop duplicating count inside `StatTile` (`label` vs `value`); fix `<h2>` -> `<h4>` heading jump by using `<h3>` inside `EvidenceItem` when single-group uses `<h2>`; use composite unique key `${item.url}-${idx}`; add clear empty-state guidance and loading skeleton/status; guard `checked_at` date; parse FastAPI `body.detail` in `company-research.ts`; fix all 3 form `id`/`name`/label a11y issues; add dossier actions linking directly to `/tracker`, `/readiness`, and `/tailor` for any researched company (beyond the 3 hardcoded registry entries).
  - **Acceptance Criteria:** Zero literal `0` rendered when `limitations=[]`; valid `h1->h2->h3` hierarchy; `0` console a11y issues; clear error message when backend returns `detail`.

- **`P3-8` — Readiness (`/readiness`)**
  - **Files:** `frontend/app/(default)/readiness/page.tsx` (`lines 24-29, 85-88, 101, 145-157, 183`), `frontend/components/readiness/{personal-roadmap.tsx, market-snapshot.tsx, public-project-evidence.tsx:79-84,109-144}`, `frontend/lib/api/readiness.ts` (`lines 19-21`).
  - **Action:** Localize 100% of hardcoded strings across `readiness/page.tsx`, `personal-roadmap.tsx`, `market-snapshot.tsx`, and `public-project-evidence.tsx` via `useTranslations()`; replace raw `<input>` in `market-snapshot.tsx:38` with `<Input>`; format `checkedAt` via `formatDate` and handle `jobs.length === 0`; fix all 6 form `id`/`name`/label a11y issues; replace silent 30-item truncation with explicit count/limit feedback and deduplicate GitHub evidence before submit; remove `onChangeCapture={() => setResult(null)}` destructive wipe; replace array-index keys with stable IDs; guard `0`-byte `NaN%` and fix rounding so `octocat.github.io` sums accurately without `0%`; stop keystrokes in username field from prematurely wiping loaded `projects`; persist `PersonalRoadmap` progress and pre-populate readiness from saved master resume/profile; parse HTTP `detail` errors in `lib/api/readiness.ts`.
  - **Acceptance Criteria:** Full i18n coverage; `0` console a11y issues; `NaN%`/`0%` language rounding resolved; roadmap progress survives reloads.

- **`P3-9` — Roadmaps (`/roadmaps`)**
  - **Files:** `frontend/app/(default)/roadmaps/page.tsx` (`line 45`), `frontend/components/roadmaps/{roadmap-track.tsx:27,28,35,79,87,103,199, roadmap-resource-link.tsx:23, roadmap-catalog.tsx:36}`, `frontend/lib/roadmaps/{catalog.ts, progress.ts}`.
  - **Action:** Fix `text-[xs]` -> `text-xs`; guard `track.nodes.length === 0` against `NaN%`; localize all 18+ nodes, milestones, estimates, prerequisites, and `aria-label` strings via `messages/*.json`; surface `writeRoadmapProgress` persistence failures to the UI; convert `<Card onClick>` clickable `<div>` (`roadmap-catalog.tsx:36`) to semantic `<button>`/`<Link>`; expand catalog from 3 to **5 curated tracks** (Frontend, Backend, Data Analyst, QA Automation, Product/Design) and sync completion progress with authenticated user profile.
  - **Acceptance Criteria:** 5 curated localized tracks; keyboard-accessible cards; zero `text-[xs]` or `NaN%`; progress synced per user.

- **`P3-10` — Weekly Plan (`/weekly-plan`)**
  - **Files:** `frontend/app/(default)/weekly-plan/page.tsx` (`lines 46, 79-84`), `frontend/components/weekly-plan/weekly-plan-item.tsx` (`line 29`), `frontend/lib/weekly-guidance/plan.ts` (`lines 84-137`).
  - **Action:** Migrate `sessionStorage` to durable `localStorage` + backend user-profile sync; render explicit loading state before hydration; add `"Start new weekly plan"` / `"Refresh"` action on the stale-week view (`lines 79-84`); remove duplicate `gap-3` / `gap-4` (`weekly-plan-item.tsx:29`); add `weeklyPlan.reviewTitle` and `weeklyPlan.reviewReason` keys across all 7 locales; connect plan generation to live tracker deadlines, resume gaps, roadmap progress, and user-configured weekly hours (with pause/reorder controls).
  - **Acceptance Criteria:** Plan persists across tabs/sessions; stale-week view offers immediate reset/regenerate; actions reflect real deadlines & hours.

- **`P3-11` — Tracker (`/tracker`), Queue (`/queue`), Job Preparation & Application Checklist**
  - **Files:** `frontend/components/tracker/{card-detail-modal.tsx:57-59,85,113,147, manual-add-application-dialog.tsx:53,145-151}`, `frontend/app/(default)/queue/page.tsx` (`lines 61,103,106-118,129,269-282,307-313,444-446,477-481`), `frontend/components/application-checklist/application-checklist.tsx:66`.
  - **Action:**
    - `CardDetailModal`: add retry button on load failure; update `detail.notes` locally on save + surface detailed errors; include day in `formatDate` (`day: 'numeric', month: 'short', year: 'numeric'`); add status selector + single-card delete (`ConfirmDialog`); persist checklist server-side across all relevant statuses.
    - `ManualAddApplicationDialog`: display `fetchResumeList` error + retry; allow selecting all valid tracker statuses (`saved`, `applied`, `response`, `interview`, etc.).
    - `/queue`: remove mandatory API key gate; surface `fetchResumeList`/`fetchPromptConfig` errors; add `ConfirmDialog` to `handleClearAll`; guard `localStorage`.
    - `application-checklist.tsx:66`: localize `"of"` via template string.
  - **Acceptance Criteria:** Users can retry failed loads, change statuses, delete cards, and queue tailoring without personal keys; destructive Clear All requires confirmation.

- **`P3-12` — Builder (`/builder`), Tailor (`/tailor`), Resumes Viewer (`/resumes/[id]`), Resume Wizard & Print**
  - **Files:** `frontend/components/builder/{resume-builder.tsx:1353,1564,2131,2180-2390, writing-panel.tsx:38,127,137}`, `frontend/app/(default)/tailor/page.tsx` (`lines 176,187-210,661-693,818,837`), `frontend/app/(default)/resumes/[id]/page.tsx` (`lines 218,233-234,258,398,409-410`), `frontend/components/resume-wizard/resume-wizard-page.tsx:164`, `frontend/lib/api/resume-wizard.ts:55`.
  - **Action:** Remove mandatory API key gates on `/tailor`, `WritingPanel`, and `resume-builder.tsx` (use hosted AI + graceful 503/limit UX); remove `<CommunityLinks variant="builder" />` (`line 2131`); fix `375x812` horizontal tab overflow and off-screen `left: -9947px` `John Doe` placeholder layout on `/builder`; standardize left-interactive / right-preview panel layout across `ats-check`, `writing`, and `jd-match`; replace silent `/tailor` redirect with clear empty-state CTA to upload/build a master resume; advance stepper `aria-current="step"` through steps 1–3; replace `window.location.reload()` (`resumes/[id]:218`) with clean React state refetch; replace fragile `'Failed to fetch'` string matching (`lines 398, 1353, 1564`) with structured HTTP/blob download error handling; localize `INTRO_QUESTION` (`resume-wizard.ts:55`); guard all `localStorage` calls; show clear AI availability state on `/resume-wizard`.
  - **Acceptance Criteria:** `375x812` mobile `/builder` has `0px` horizontal overflow; `/tailor` works without personal keys and guides users without a master resume cleanly.

- **`P3-13` — Settings (`/settings`) Transition to Hosted Workspace Preferences**
  - **Files:** `frontend/app/(default)/settings/page.tsx` (`lines 640-661, 741-742, 830-837, 1030, 1639-1679`), `frontend/lib/api/config.ts` (`lines 160, 185`).
  - **Action:** Hide raw 14-provider BYOK controls and local-only `ollama`/`claude_cli`/`chatgpt`/`agent` options in hosted production (`NEXT_PUBLIC_ENABLE_LOCAL_AI_SETTINGS=false` default), surfacing hosted AI quota/status, account/profile preferences, language, visual effects toggle, and data export/delete controls instead; remove `[ SETUP REQUIRED ] > No API key configured.`; gate/hide `RESET DATABASE` in hosted UI; surface `handleFeatureConfigChange` errors; clear Pathfinder-prefixed `localStorage` keys on reset; wrap any retained password/key input inside `<form>` with explicit `<label for>` to fix the 2 browser console a11y/DOM issues.
  - **Acceptance Criteria:** Zero `Resume Matcher` branding/links in `/settings`; `0` console a11y/DOM issues; hosted users see clear Pathfinder account & AI service status rather than developer BYOK forms.

#### Phase 3 Objective Verification Gate

| Check | Command / Tool | Pass Condition |
|---|---|---|
| TypeScript & Lint | `Set-Location frontend; npx tsc --noEmit --incremental false; npm run lint` | Exit `0`, `0` TS errors, `0` `oxlint` warnings/errors, `0` `oxfmt` failures |
| Swiss Guard | `Set-Location frontend; node scripts/swiss-guard.mjs` | Exit `0`, **0 violations**, `tests/swiss-guard.allowlist.json` = `{}` |
| Production Build | `Set-Location frontend; npm run build` | Exit `0` |
| `a11y-debugging` MCP Runbook (all 14 `(default)` UI routes) | `lighthouse_audit` + Node filter, `list_console_messages(types:["issue"])`, `take_snapshot`, 4 `a11y-snippets.md` evals, `press_key` Tab/Shift+Tab/Escape | `0` Lighthouse a11y failures, `0` console issues, `0` orphaned inputs, `>=24px/48px` tap targets, `>=4.5:1/3:1` contrast, `0` keyboard traps |
| CodeRabbit CLI Gate (Phase 3 Exit) | `"<abs-path>\coderabbit.exe" review --agent --dir frontend` | `authenticated: true`, `0` secrets, `0` unresolved `critical`/`major` findings |

---

### Phase 4 — Test Suites, Swiss Guard, CI/CD Workflows & CodeRabbit Quality Gate

**Goal:** Achieve 100% green, isolated, deterministic local and CI test suites across backend, frontend, and Playwright E2E, with zero flaky timeouts or stale tests. *(Covers `AUDIT_REPORT.md` Sections `2.3`, `5`, `GATE_RESULT.md`.)*

- **`P4-1` — Backend Test Isolation (`pytest.ini`, `conftest.py`) & Coverage Expansion**
  - **Files:** `backend/pytest.ini` (new), `backend/tests/conftest.py` (new), `backend/tests/test_job_source_context.py`, new/expanded tests in `backend/tests/`.
  - **Action:**
    1. Create `backend/pytest.ini` setting `asyncio_default_fixture_loop_scope = function` (eliminating `PytestDeprecationWarning`).
    2. Create `backend/tests/conftest.py` configuring deterministic test env vars (`DATA_BACKEND=sqlite`, isolated `tmp_path` DB, `API_AUTH_KEY`, `JWT_SECRET_KEY` `>= 32` bytes to fix `InsecureKeyLengthWarning`, `RATE_LIMIT_BACKEND=memory`, mock/empty external keys) *before* any test imports `app.config` or `app.main`.
    3. Refactor `test_job_source_context.py` to use `tmp_path` instead of writing inside `backend/tests/`.
    4. Add behavioral tests for: `resumes.py` (all 22 routes including replay idempotency), `config.py` (all 15 routes including auth-gated reset/keys & SSRF rejection), `enrichment.py`, `resume_wizard.py`, `ats.py`, `writing.py`, `chatgpt.py` (hosted `410` vs local `409`), `jobs.py` queue/worker lifecycle, `health.py`/`meta.py` (no shadowing + root `/health`), retired legacy Jinja `/`/`/result`/`/static/*`, `app/mcp_server/` tools, `Supabase` / SQLAlchemy repository parity, `crypto.py` dual-read domain migration, `rate_limiter.py` (eviction & Redis Lua atomicity), `queue_worker.py`, `ats.py`, `improver.py`, `parser.py`, and `host_guard.py`.
  - **Acceptance Criteria:** Default `pytest -p no:cacheprovider -v -ra --tb=short` (without manual env exports) passes **100%** with `0` failures, `0` skips, `0` project/`pytest-asyncio` deprecation warnings, and `0` unawaited-coroutine warnings.

- **`P4-2` — Frontend Formatting, Stale Tests, Worker Pool & Playwright E2E Expansion**
  - **Files:** `frontend/vitest.config.ts`, `frontend/tests/{gl-effects.test.tsx, settings-community.test.tsx, swiss-guard.test.ts}`, 9 unformatted files (`GATE_RESULT.md`), new page tests for `app/(default)/page.tsx`, `builder/page.tsx`, `tracker/page.tsx`, `frontend/tests/browser/reliability_flow.py`.
  - **Action:**
    1. Run `npm run format` (`oxfmt`) across `frontend/` to fix all 9 formatting failures.
    2. Update `tests/gl-effects.test.tsx` (`FPS=16`, `maxDpr={1}`) and `tests/settings-community.test.tsx` (matching Pathfinder Settings About / zero upstream links); verify `tests/swiss-guard.test.ts` passes with `{}` allowlist.
    3. Fix `vitest.config.ts` CJS/ESM deprecation warning (rename to `vitest.config.mts` or align module config) and tune worker pool / `maxWorkers` so all 191+ test files run cleanly with **0** `[vitest-pool-runner]` worker timeouts.
    4. Add direct page-level Vitest suites for `/`, `/builder`, and `/tracker` (`kanban-board` full lifecycle).
    5. Expand `frontend/tests/browser/reliability_flow.py` into an executable Playwright suite (and wire an `npm run test:e2e` script) covering `/`, `/dashboard`, `/opportunities` (including Adzuna/Jooble tailor handoff), `/companies`, `/readiness`, `/roadmaps`, `/weekly-plan`, `/tracker`, `/settings`, `/queue`, `/resumes/[id]`, `/print/resumes/[id]`, and offline state.
  - **Acceptance Criteria:** `npm run lint`, `npm run typecheck`, `npm run guard`, `npx vitest run` (full default run, no manual flags needed), `npm run build`, and Playwright E2E all exit `0`.

- **`P4-3` — CI/CD Workflows (`.github/workflows/backend-ci.yml` & `frontend-ci.yml`)**
  - **Files:** `.github/workflows/backend-ci.yml`, `.github/workflows/frontend-ci.yml` (new), `backend/README.md` (`line 183`).
  - **Action:**
    1. Fix `.github/workflows/backend-ci.yml`: align lockfile generator (`uv pip compile` vs `pip-tools` in `backend/README.md`), expand `py_compile` to cover `app/*.py`, `app/core/*.py`, `app/domain/*.py`, `app/routers/*.py`, `app/services/**/*.py`, `app/repositories/*.py`, `app/schemas/*.py`, `app/mcp_server/**/*.py`, `services/*.py`, `tests/*.py`, `scripts/*.py`, and run full `pytest`.
    2. Create `.github/workflows/frontend-ci.yml` running `npm ci`, `npm run typecheck`, `npm run lint`, `npm run guard`, `npm run test`, and `npm run build` on Node `24.22.1`.
  - **Acceptance Criteria:** Both workflows validate cleanly against root Git tree and match local developer commands.

- **`P4-4` — Pre-Release CodeRabbit CLI `--agent` Quality Gate**
  - **Action:** Run full CodeRabbit CLI review (`--base main` or `--committed` + `--uncommitted`) across `backend/`, `frontend/`, and `.github/workflows/` per Section 4.3, fixing all `critical` and `major` issues and re-verifying.
  - **Acceptance Criteria:** CodeRabbit `complete` status (`!= review_skipped`), `0` unresolved `critical`/`major` findings.

#### Phase 4 Objective Verification Gate

| Check | Command | Pass Condition |
|---|---|---|
| Backend full test suite | `Set-Location backend; .\.venv\Scripts\python.exe -m pytest -p no:cacheprovider -v -ra --tb=short` | Exit `0`, **0 failed, 0 skipped, 0 project/`pytest-asyncio`/coroutine warnings** |
| Backend route audit | `Set-Location backend; .\.venv\Scripts\python.exe scripts/audit_route_access.py` | `0` unguarded sensitive/destructive routes |
| Frontend full verification | `Set-Location frontend; npm run typecheck; npm run lint; npm run guard; npx vitest run; npm run build` | All exit `0`; `0` worker timeouts; `0` Swiss Guard hits |
| Playwright E2E suite | `Set-Location frontend; npm run test:e2e` (against local dev/prod build) | Exit `0` across core + all Pathfinder routes |
| CodeRabbit CLI Gate (Phase 4 Exit) | `"<abs-path>\coderabbit.exe" review --agent --base main` | `authenticated: true`, `0` secrets, `0` unresolved `critical`/`major` findings |

---

### Phase 5 — Staged Vercel Preview/Production Deployment, Live Verification & Documentation Reconciliation

**Goal:** Validate the complete remediated stack in Vercel Preview, obtain explicit owner promotion approval, ship to production, verify live telemetry/a11y/security/latency, and synchronize all project documentation. *(Covers `AUDIT_REPORT.md` Sections `1.1–1.5`, `6`.)*

- **`P5-1` — Configure Vercel Environments & Deploy to Preview**
  - **Files/Config:** `frontend/next.config.ts` (`output: process.env.VERCEL ? undefined : 'standalone'`), Vercel Project Env Vars (`frontend` & `backend`).
  - **Action:**
    1. Set `frontend/next.config.ts` `output: process.env.VERCEL ? undefined : 'standalone'` so Vercel uses its native serverless preset while Docker retains standalone output.
    2. Verify Vercel `backend` env vars (`DATABASE_URL` Supabase Postgres pooler, `SUPABASE_URL`, `SUPABASE_ANON_KEY`/`JWT_JWKS`, `RATE_LIMIT_BACKEND=redis` + `RATE_LIMIT_REDIS_URL`, `CORS_ORIGINS`, `FRONTEND_BASE_URL`, `ALLOWED_HOSTS`, `ENABLE_LOCAL_AI_PROVIDERS=false`, `ENABLE_DANGEROUS_ADMIN_RESET=false`, `FIRECRAWL_API_KEY`, `ADZUNA_APP_ID`/`ADZUNA_APP_KEY`, `JOOBLE_API_KEY`, `GITHUB_TOKEN`, operator AI keys) and `frontend` env vars (`BACKEND_ORIGIN`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ENABLE_LOCAL_AI_SETTINGS=false`). Never upload `.env` files.
    3. Deploy to **Preview** first (`vercel` preview URLs).
  - **Acceptance Criteria:** Both Preview builds succeed cleanly; zero build-time `BACKEND_ORIGIN` or bundle-size errors.

- **`P5-2` — Execute Full Preview Verification & Obtain `<HARD-GATE>` Production Approval**
  - **Action:** Run full automated HTTP, header, SSR, auth-boundary, latency, Chrome DevTools MCP `a11y-debugging` (Section 4.2), and Playwright E2E checks against the **Preview** URLs. Present exact verification evidence to the owner and obtain explicit **Sign-Off 6** approval before promoting to production (`pathfinder-web-ivory.vercel.app` & `pathfinder-api-nine.vercel.app`).
  - **Acceptance Criteria:** 100% Preview gate pass + explicit owner promotion approval.

- **`P5-3` — Promote to Production & Run Post-Deploy Live Verification**
  - **Action:** Promote verified Preview builds to `pathfinder-web-ivory.vercel.app` and `pathfinder-api-nine.vercel.app`, then execute every live probe in the Phase 5 Gate Table below (confirming `/resumes/nonexistent-id` & `/print/resumes/nonexistent-id != 500`, `GET /resumes != 404`, `/health` & `/api/v1/health = 200`, legacy Jinja & `/auth/github`/`/auth/me` drift resolved, `401`/`403` on unauthenticated private/destructive endpoints, strict CORS, full CSP/security headers & no `ACAO: *`, `/favicon.ico`/`/robots.txt`/`/sitemap.xml = 200`, warm `/resumes/list < 3s` with `0` timeouts, `0` `Resume Matcher` strings, `0` Lighthouse/console a11y failures).
  - **Acceptance Criteria:** Every live production probe passes with zero regressions.

- **`P5-4` — Documentation Reconciliation**
  - **Files:** `ARCHITECTURE.md`, `backend/ARCHITECTURE.md`, `backend/README.md`, `PREREQUISITES.md`, `docs/ARCHITECTURE_TARGET.md`, `docs/SECURITY_ROUTE_AUDIT.md`, `docs/PROJECT_REVIEW.md`, `docs/OVERNIGHT_HANDOFF.md`, `backend/VULNERABILITY_REGISTER.md`, `frontend/CLAUDE.md`, `docs/archive/{PROJECT_DNA.md, FRONTEND_ROADMAP.md}`.
  - **Action:**
    1. Update `ARCHITECTURE.md` and `backend/ARCHITECTURE.md` to reflect active `lifespan` worker, unified SQLAlchemy/Postgres persistence, Supabase Auth + `owner_id` boundary, Adzuna/Jooble adapters, and retired Jinja templates.
    2. Reconcile `backend/README.md` (`uv pip compile` vs `pip-tools` match with `backend-ci.yml`, unified DB settings, current OpenAPI endpoints).
    3. Update `docs/SECURITY_ROUTE_AUDIT.md` and `backend/VULNERABILITY_REGISTER.md` (`VR-005`, `VR-006`, `VR-012`) with verified post-remediation audit counts and resolved status.
    4. Annotate `docs/PROJECT_REVIEW.md` and `docs/OVERNIGHT_HANDOFF.md` with current verified `tsc`/`vitest`/`pytest` state; ensure `PROJECT_DNA.md` and `FRONTEND_ROADMAP.md` are marked superseded in `docs/archive/`.
  - **Acceptance Criteria:** Zero contradictions between `README.md`, `PREREQUISITES.md`, `ARCHITECTURE.md`, `backend/ARCHITECTURE.md`, CI workflows, and deployed live code.

#### Phase 5 Objective Verification Gate

| Check | Live Probe / Tool | Pass Condition |
|---|---|---|
| Dynamic SSR & Index Routes | `GET https://pathfinder-web-ivory.vercel.app/resumes/nonexistent-id`, `/print/resumes/nonexistent-id`, `/resumes` | Zero `500`s; `/print/resumes/nonexistent-id` renders `data-print-error="resume-unavailable"`; `/resumes != 404` |
| Static Root Assets | `GET /favicon.ico`, `/robots.txt`, `/sitemap.xml` | All HTTP **`200`** |
| API Health & Legacy Cleanup | `GET https://pathfinder-api-nine.vercel.app/health`, `/api/v1/health`, `/`, `/result` | `/health` & `/api/v1/health` **`200`** unshadowed; legacy Jinja HTML & `/auth/github`/`/auth/me` drift gone |
| Auth & Destructive Boundary | Unauthenticated requests to `/api/v1/config/{reset,api-keys,llm-api-key}`, `/resumes/list`, `/applications`, `/jobs/queue`, `/metrics` | `/config/reset` **`403`/`404`**; all private/admin endpoints **`401`/`403`** |
| CORS & Security Headers | `OPTIONS /api/v1/status` (`pathfinder-web-ivory.vercel.app` vs `evil.example.com`); `HEAD https://pathfinder-web-ivory.vercel.app/dashboard` | Valid `ACAO` for web origin, rejected for `evil.example.com`; `CSP`, `XFO: DENY`, `XCTO: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`; **no `ACAO: *`** |
| Latency & Polling | Cold/warm `GET /api/v1/resumes/list` & Network panel across open `/dashboard` for 30s | Warm `/resumes/list < 3s` (**0** `8.06s` timeouts); **0** 10s `/config/llm-api-key` polling requests |
| Live Branding & Integrations | Inspect `/dashboard`, `/builder`, `/settings`, `POST /api/v1/companies/research`, `POST /api/v1/opportunities/search` | **0** `Resume Matcher`/`@srbhr` UI strings; live Firecrawl/Adzuna/Jooble/GitHub return real results or accurate non-error status |
| Live Chrome DevTools MCP `a11y-debugging` | `lighthouse_audit`, `list_console_messages`, `take_snapshot`, 4 `a11y-snippets.md` evals, keyboard navigation on production URLs | `0` Lighthouse a11y failures, `0` console issues across all 14 `(default)` UI routes |
| CodeRabbit CLI Gate (Phase 5 Final) | `"<abs-path>\coderabbit.exe" review --agent --base main` | `authenticated: true`, `0` secrets, `0` unresolved `critical`/`major` findings |

---

## 6. Complete 6-Area Audit Traceability Matrix

Every section (`1.1`–`6`) of `AUDIT_REPORT.md` and every granular item from `frontend_audit.md`, `backend_plugins_audit.md`, `GATE_RESULT.md`, and `live_deployment_audit.md` maps explicitly to a Phase and Task ID below.

| Audit Section | Audited Fault Summary | Phase & Task ID(s) |
|---|---|---|
| **`1.1`** | Dynamic SSR `/resumes/[id]` & `/print/resumes/[id]` HTTP `500` (`isomorphic-dompurify`/`jsdom`) | `P0-2`, `P5-3` |
| **`1.2`** | Unauthenticated HTTP `200` on `/config/*`, `/resumes/list`, `/applications`, `/jobs/queue`, `/metrics`; UI `RESET DATABASE`; inconsistent `require_api_key` | `P0-1`, `P2-2`, `P3-13`, `P5-3` |
| **`1.3`** | Backend CORS rejecting `https://pathfinder-web-ivory.vercel.app` (`400`, `ACAO: None`) | `P0-3`, `P5-3` |
| **`1.4`** | `/health` `404`, `/api/v1/health` shadowing, `/auth/callback` `404`/`403`, `/chatgpt/models` `502`, `/auth/github` `503` & `/auth/me` `401` (`31c92f2`), `/companies/research` `503`, `/opportunities/search` wrong UI error, missing `/favicon.ico`/`/robots.txt`/`/sitemap.xml`/`/resumes` | `P0-4`, `P2-2`, `P2-4`, `P3-1`, `P3-6`, `P5-1`, `P5-3` |
| **`1.5`** | Live/local `/settings` drift; `/api/v1/status` Postgres vs `integrations.py` SQLite drift; legacy Jinja UI (`/` & `/result`, `/static/css/style.css` `404`); missing CSP/headers & `ACAO: *`; `7.09s` cold start & `8.06s` `/resumes/list` timeout; `10s` `StatusCacheProvider` polling | `P0-3`, `P0-4`, `P2-3`, `P3-3`, `P3-4`, `P3-13`, `P5-3` |
| **`2.1`** | Missing `pathfinder-project` / `frontend-skill` outside `.codex`; hardcoded `.codex` path in `CLAUDE_CODE_PHASE_2_HANDOFF.md`; broken `RTK` refs in handoffs | `P1-3`, `P1-4` |
| **`2.2`** | `PREREQUISITES.md` conflating assistant MCP plugins (`Firecrawl`, `Tinyfish`, `GSC Wizard`, `Vercel`) with runtime app; outdated Vercel visibility claim | `P1-4`, `P5-4` |
| **`2.3`** | `.claude/settings.local.json` Unix `Bash`; `Resume-Matcher/.claude/` leakage; `frontend/AGENTS.md` & `CLAUDE.md` missing routes; dual `framer-motion` + `motion` alias; false Firebase `.cursor/plans/`; broken `.github/workflows/backend-ci.yml` & missing `frontend-ci.yml` | `P1-4`, `P3-2`, `P4-3` |
| **`2.4`** | User-level `~/.` duplicate `superpowers`/`caveman`, unrelated skill/plugin bloat, stale `Downloads\part-2` grants in `.gemini/config.json`, plaintext bearer token & hardcoded path/`elevated` sandbox in `.codex/config.toml` | `P1-5` |
| **`3.1`** | No unified nav / `Back to Dashboard` dead ends; nested `<main>` on 4 routes; SSR `<html lang="en-US">`; print error shell; Lato/Raleway vs `--font-sans`/`--font-mono` & `.opportunity-result-card` CSS; underused `PathfinderMascot`; `BlockDissolveProvider` & `GLCanvas` motion hazards; missing offline state | `P3-1`, `P3-2`, `P3-3` |
| **`3.2`** | `/dashboard` & `/` mandatory API key gates; incomplete `/` hero & missing language selector; `DashboardWorkspaceGuide` stuck `'loading'`, hardcoded `'pending'`, `<a href>`, `"of"`; focus `Checking...` flash; `otherMasters` missing Retry/Delete; 10 unguarded `localStorage` calls; `CommunityLinks` strip | `P0-1`, `P3-3`, `P3-4`, `P3-5` |
| **`3.3`** | `/opportunities` broken `aria-describedby` & 3 form a11y issues; swallowed aggregator errors; `MarketSkillSignals` excluding Adzuna/Jooble; misleading empty state; missing URL/text import & Save/Hide; unguarded `checked_at` | `P3-6` |
| **`3.4`** | `/companies` JSX `0` leak; duplicate `StatTile` counts; `<h2>`->`<h4>` skip & `key={item.url}` collision; missing empty/loading states & `checked_at` guard; `company-research.ts` dropping `detail`; 3 form a11y issues; 3-company hardcoded link limit | `P3-3`, `P3-7` |
| **`3.5`** | `/readiness` hardcoded English (`readiness/page.tsx`, `PersonalRoadmap`, `MarketSnapshot`, `PublicProjectEvidence`); raw `<input>`; `0/0`; 6 form a11y issues; 30-item truncation & duplicate GitHub evidence; `onChangeCapture` wipe; array-index key; `NaN%`/`99%`/`0%` rounding; ephemeral state; disconnected profile; generic API error | `P2-4`, `P3-2`, `P3-3`, `P3-8` |
| **`3.6`** | `/roadmaps` invalid `text-[xs]`; `NaN%` division risk; hardcoded English catalog/labels; ignored `writeRoadmapProgress` failure; `localStorage`-only 3 tracks (vs 5); clickable `<div onClick>` | `P3-9` |
| **`3.7`** | `/weekly-plan` `sessionStorage` loss; missing loading & stale-week reset; disconnected from tracker/hours; duplicate `gap-3`/`gap-4`; missing `weeklyPlan.reviewTitle`/`reviewReason` keys | `P3-3`, `P3-4`, `P3-10` |
| **`3.8`** | `CardDetailModal` retry/notes/date/status/delete/checklist; `ManualAddApplicationDialog` swallowed errors & status limit; `/queue` API key gate, swallowed errors, unconfirmed `handleClearAll`, unguarded `localStorage`; critical `opportunity-tailor-handoff.ts` aggregator regex/HTTPS bug; `application-checklist.tsx` `"of"` | `P3-6`, `P3-11` |
| **`3.9`** | `/tailor` & `writing-panel.tsx` API key gates; `resume-builder.tsx` `CommunityLinks`, `"Resume Matcher"` placeholder, `375x812` tab overflow, off-screen `John Doe`, inverted panel splits; silent `/tailor` redirect & frozen stepper; `resumes/[id]` `window.location.reload()`, `'Failed to fetch'` check, unguarded `localStorage`; `resume-wizard` `INTRO_QUESTION` & LLM warning | `P3-4`, `P3-12` |
| **`3.10`** | `/settings` desktop-local 14-provider BYOK & `RESET DATABASE`, `APP_NAME`, `AGENT_SETUP_URL`, dead `SettingsSupportStrip`, swallowed `handleFeatureConfigChange`, leftover Pathfinder `localStorage` keys, 1 unlabeled input & password-outside-`<form>` | `P0-1`, `P3-4`, `P3-13` |
| **`3.10 / 11-12` (`frontend_audit.md`)** | 20 leaked locale keys across 7 catalogs; `es.json` (10) & `fr.json` (14) untranslated keys; `logo.svg`; `en` `'🇺🇸'` flag; `resume_matcher_*` storage keys; unused `@upstash/redis`; incomplete `lib/api/index.ts`; inconsistent `credentials: 'include'` & error parsing; missing `vercel.json` / conditional `output` | `P3-3`, `P3-4`, `P5-1` |
| **`4.1`** | Missing FastAPI `lifespan` (`queue_manager.start()`, migrations, cleanup); missing `DatabaseBusyError` `503` handler; `chatgpt_callback_router` prefix; dead `HostGuardMiddleware` & CORS mismatch; missing `WindowsProactorEventLoopPolicy`; `"Career Intelligence Engine"` & inaccurate comment | `P0-3`, `P0-4`, `P2-1` |
| **`4.2`** | Unauthenticated `/config/reset` & key/data endpoints; missing `owner_id`; `MemoryRateLimiter` & `RedisRateLimiter` bugs; `observability_middleware` & `JobApplicationService._tasks` leaks; dead `core/config.py`, duplicate `gemini_api_key`, import-time aborts; hardcoded Supabase ref; Jooble `api_key` in URL; `?api_key=` param | `P0-1`, `P2-1`, `P2-2` |
| **`4.3`** | Dual AI stacks (`google-generativeai` vs `litellm`); `GeminiAIProvider` bypassing `Settings`; `AIReport` fabricated metrics; `"gpt-5-nano-2025-08-07"` & desktop-only `claude_cli`/`agent`; `api_base` SSRF probe | `P2-2`, `P2-4` |
| **`4.4`** | `opportunities.py` unfiltered `market_results`, Adzuna 150-char excerpt, `auto` fallback; `companies.py` duplicate regex, missing auth/quota/cache/disambiguation; `PathfinderScorer` `AttributeError` & IQ/`+15%` fabrications; legacy Jinja `"College Tier"` templates; `project_evidence.py` missing `GITHUB_TOKEN` & FIFO cache; `JobApplicationService` naming & `resumes.py` replay bug | `P0-4`, `P2-3`, `P2-4` |
| **`4.5`** | `SupabasePredictionRepository` async/sync `TypeError`; `sqlite` `InMemoryPredictionRepository` loss; 3 `.db` files; dead `Firestore*`; stale `backend/frontend-sdk/`; broken `seed_demo_data.py`; `google-generativeai`/`tinydb`; backend `Resume Matcher` strings, `resume_matcher.db`, `crypto.py` HMAC domain | `P1-3`, `P2-3`, `P2-5` |
| **`5`** | Broken `backend/venv`; missing `pytest.ini`; default `pytest` 8/87 failures & isolated supabase `TypeError`; 0 tests for `resumes.py`/config/etc.; `test_job_source_context.py` temp dir; `oxfmt` 9 failures; Swiss Guard 4 hits; Vitest 3 files / 5 tests + 6 worker timeouts + ESM warning; missing `/`/`/builder`/`/tracker` tests & unattached `reliability_flow.py` | `P1-3`, `P4-1`, `P4-2` |
| **`6`** | Missing root `.git` vs nested `Resume-Matcher/.git`; empty `static/`/`templates/`, duplicate `jobs.db`, dual venvs, `.pytest-temp-*`, root handoffs/research clutter, `docs/coordination/` logs; doc contradictions across `PREREQUISITES.md`, `backend/README.md`, `PROJECT_REVIEW.md`, `OVERNIGHT_HANDOFF.md`, `ARCHITECTURE.md`, `PROJECT_DNA.md`, `FRONTEND_ROADMAP.md` | `P1-2`, `P1-3`, `P1-4`, `P4-3`, `P5-4` |
