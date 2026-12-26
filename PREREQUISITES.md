# Pathfinder prerequisites

## Local job-search and model providers

Set the following values in the ignored `backend/.env` file, then restart the backend. Use your own provider-issued values. The example file contains variable names only.

| Variables | Behavior |
|---|---|
| `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `ADZUNA_COUNTRY` | Adzuna search, default country `in`. Evaluation access is for testing. Check the applicable licence before ongoing or paid use. |
| `JOOBLE_API_KEY`, `JOOBLE_COUNTRY` | Jooble search, default `in`. Set the country matching the domain that issued the key. Supported values are `in`, `us`, `gb`, `de`, `ua`. |
| `FIRECRAWL_API_KEY` | Company research web search. |
| `OPENAI_API_KEY`, `GEMINI_API_KEY`, `XAI_API_KEY` | Model credentials. Select OpenAI, Gemini or xAI Grok in Settings. Saved provider keys take precedence over environment keys. |

On Opportunities, use **Search job aggregators** to make an explicit request. Automatic fallback tries Jooble after an empty or failed Adzuna search only when the configured countries match. Each request can consume provider quota. Job listings link to their original source. Aggregator results are excluded from the local skill-frequency summary.

No provider credentials or live-call results are included in the repository. Supabase remains unchanged. The model picker selects one provider at a time and does not automatically send prompts to other providers.

Provider references: [Adzuna API](https://developer.adzuna.com/overview), [Adzuna terms](https://developer.adzuna.com/docs/terms_of_service), [Jooble REST API](https://help.jooble.org/en/support/solutions/articles/60001448238-rest-api-documentation), [Jooble India](https://in.jooble.org/api/about), [LiteLLM xAI](https://docs.litellm.ai/docs/providers/xai).

This file separates what is already present, what can be installed locally, and what must be provisioned by an external provider. Do not put real credentials in this file.

## Local development setup

| Prerequisite | Workspace requirement | Current check |
|---|---|---|
| Node.js | frontend/package.json declares 24.22.1 | Official Node 24.22.1 Windows x64 archive is installed under `%LOCALAPPDATA%\PATHFINDER-tools\node-v24.22.1` and its SHA256 was checked against Node's release checksum file. System Node 24.18.0 was left unchanged. `frontend/.nvmrc` pins 24.22.1. |
| npm | Use npm and frontend/package-lock.json | Bundled npm 11.19.1 is available with the project-pinned local Node. System npm 11.16.0 was left unchanged. |
| Python | Backend CI uses Python 3.12 | Python 3.12.10 is installed. |
| Git | Needed for branches, diffs and CI checkout | Git 2.55.0 is installed. The PATHFINDER root itself is not a Git repository. Resume-Matcher/ is a separate repository. Decide the intended root repository structure before initializing one. |
| Frontend packages | npm ci from frontend/ | node_modules exists. Recreate from lock file after confirming Node 24.22.1. |
| Backend packages | Install backend/requirements.txt in a local venv | Installed in backend/.venv; pip check reported no broken requirements. |
| Playwright Chromium | Required by backend/app/pdf.py for PDF rendering | Download completed. Playwright 1.66.1 lists Chromium 1260 in the local cache. |
| Local backend environment | Copy backend/.env.example and provide safe development auth values | backend/.env was created with random local API/JWT secrets and blank GitHub/Gemini keys. It is ignored. |
| Frontend dependency security | Install a patched Next.js and repair compatible dependency advisories | Next.js is pinned to 16.5.3; `experimental.agentUpgrade` is set to `security`. `npm audit fix` completed with 0 reported vulnerabilities. |

## Connected development plugins

These connected tools can accelerate research and project operations, but they run in the development assistant. They do not provide credentials to the deployed Pathfinder app, and they do not replace backend provider adapters or user consent.

| Tool | Useful Pathfinder work | Current access check |
|---|---|---|
| Firecrawl | Crawl public pages, map site URLs, extract structured job pages, compare source changes, and research provider documentation. Suitable for a controlled public-source ingestion prototype. | Connected and available. Prior product research used it. Runtime API key and source-specific permissions still need separate configuration. |
| GitHub | Inspect the connected repositories, review code/issues/PRs, and later help maintain this project. | Connected account sees 11 repos, including `tigerkun/PATHFINDER`. The workspace folder itself is not a Git checkout; the remote repo should be compared with this local workspace before making repo operations. |
| Supabase | Inspect projects, schemas and logs; later help manage the chosen database. | Connected account sees four projects; the project named `intern` is inactive. No project is yet configured in the local backend environment. Select/activate the intended project before connecting app data. |
| Vercel | Inspect deployment status/logs, project configuration and domains; deploy only after a deployment task is explicitly requested. | Connected, but no Vercel projects are currently visible. |
| Tinyfish | Run repeatable browser tasks or monitors against public pages when an API/feed is unavailable, and collect structured observations. | Connected. Treat it as development-side research/automation; do not use it to bypass login, bot controls, source terms, or to submit applications without user review. |
| GSC Wizard | After deployment, inspect indexing, queries, clicks and page performance to improve the product's public acquisition. | Plugin is installed and connected. `get_account_info` returned paid access (trial end reported as 2027-01-01) and one connected Google account with Search Console scope. `list_sites` returned no registered properties. Register a Search Console property after the site is added and verified in Google Search Console. |

Use Firecrawl/Tinyfish for approved public-source experiments and save the source URL, retrieval time, attribution, freshness, and permitted retention with each record. For production, prefer official feeds or partner APIs where available. Neither assistant-side plugin access nor a successful crawl establishes permission to republish a site's listings or access authenticated pages.

### Recreate local environments

PowerShell from workspace root:

    Set-Location frontend
    npm ci
    npm run dev

Backend dependencies:

    Set-Location backend
    python -m venv .venv
    .\.venv\Scripts\python.exe -m pip install --upgrade pip
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    Copy-Item .env.example .env

Before starting the backend, replace required local development values in backend/.env. Never commit .env. Start the API from backend/ with:

    .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload

The backend startup requires API_AUTH_KEY. In hybrid or JWT mode it also requires JWT_SECRET_KEY. Read backend/.env.example and backend/app/config.py for exact settings and safe local values.

## Product integrations by phase

The APIs below are the proposed stack in PRODUCT_PLAN.md. A listed API is not installed or configured merely because its docs are linked. Do not add unused SDK dependencies before implementing a provider adapter. Existing httpx and Google API packages can cover initial REST/OAuth work; add a provider SDK only when it reduces real maintenance.

| Phase | Provider or prerequisite | What must exist before implementation | Current state |
|---|---|---|---|
| Company research | Firecrawl | Server-side API key, quota and retention review | A bounded company search adapter and UI exist. Set `FIRECRAWL_API_KEY` privately in backend/.env to enable it. Live provider access has not been verified here. Job URL import remains planned. |
| Job connectors | Greenhouse / Lever / Ashby | Employer board identifiers; public listing endpoint contract; source-specific attribution and refresh policy | All three backend adapters exist. The current page exposes Greenhouse inputs; the other inputs are assigned to the component integration. These feeds are per employer board. No key is needed. |
| Broader listings | Adzuna | Developer account and API credentials, regional/internship coverage check, attribution and redistribution permission, cost review | Not configured. |
| Company salary context | Adzuna salary/histogram/historical endpoints; salary from permitted job listings | API key, country/role coverage check, currency/pay-period handling, provider attribution and redistribution terms | Not configured. The official docs describe salary and vacancy endpoints; local availability and reuse rights still need checking. |
| Company public opinion | Reddit Data API, if approved | App registration, current API/Data API terms, privacy disclosures, attribution, removal handling, rate limits and minimum sample policy | Not configured. Quora has no verified permitted runtime API in this plan. |
| Company facts | Official company about/careers pages; possibly a jurisdiction-scoped registry | Company-name/alias matching, source date, public data license and territory coverage | No runtime source connected. Firecrawl is available to the assistant but is not a Pathfinder runtime adapter. |
| Profile evidence | GitHub | Public-read policy first; if private/user-authorized access is needed, register an OAuth or GitHub App, narrow scopes, callback URLs and disconnect behavior | Role readiness supports an explicit public repository lookup and user-reviewed evidence. Account ownership is self-reported. Private access and persistent connections remain unimplemented. |
| Role/skill catalog | ESCO; optionally O*NET for US roles | Decide geography and taxonomy mapping; review version, usage terms and language coverage | No integration found. |
| AI features | Existing configurable providers | Confirm provider, allowed data use, privacy settings, budget and schema/validation strategy per task | AI provider infrastructure exists. Active providers depend on local settings. |
| App-owned email | Resend or another selected mail provider | Account, verified sending domain, API key, sender identity, templates and unsubscribe/notification preferences | Not configured. |
| User-sent application email | Gmail API | Google Cloud project, OAuth consent configuration, authorized redirect URI, Gmail send scope, token storage/revocation, and any required Google verification | Google client libraries are installed. User Gmail consent/send flow is not confirmed as implemented. |
| WhatsApp alerts | Meta WhatsApp Business Cloud API | Meta business portfolio, WhatsApp Business account, registered sender number, app credentials, webhook endpoint/verification, approved templates and opt-in UX | Not configured. |
| Hosted data/auth | Supabase | Project URL, database/migrations, Auth configuration, owner/RLS policies, Storage rules, backup and deletion plan | Backend supports Supabase in selected code paths. No project credentials are set in the example file. |
| Durable hosted work | Supabase Queues or another chosen queue | Hosted database/queue enabled, worker deployment, retry/idempotency model, monitoring and shutdown behavior | Prediction jobs currently use in-process asyncio tasks. Durable worker is not implemented. |
| Error reporting | Sentry | Project(s), environment DSN, release naming and PII scrubbing | Not configured. |
| Product analytics | PostHog | Project, consent/analytics policy, data-region choice and event schema without resume/job text payloads | Not configured. |

### Job platforms with no verified general public search feed

Firecrawl checked these public sources on 25 December 2026. The current [LinkedIn Job Posting API overview](https://learn.microsoft.com/en-us/linkedin/talent/job-postings/api/overview) describes partner posting access and says new partnerships are not being accepted; it does not document a general candidate-facing search API. The [Greenhouse/Naukri integration page](https://integrations.greenhouse.com/partners/naukri) describes employers distributing jobs from Greenhouse to Naukri, not a Pathfinder-wide candidate search API. The search did not locate official general-purpose developer/API materials for Internshala; a private partner route may still exist.

Before promising those feeds, obtain official partner/API access details. Until then, support user-pasted links and descriptions and send users to the source site to apply. Do not use login cookies or user passwords to automate access.

## Credentials and environment rules

- Keep real keys in ignored local env files or a secret manager. The backend example file is safe to copy and fill locally.
- Never add provider keys to NEXT_PUBLIC variables. Those are delivered to browser code.
- Use least-privilege credentials and separate development and production credentials.
- Record each variable's purpose, scope, refresh/revocation path, owner and rotation procedure.
- Do not paste credentials into prompts, issue comments, source files, screenshots, analytics or logs.
- Do not commit OAuth tokens, environment files, database files, exports or user resumes.

## Before building the first external connector

1. Select one user journey and one source. Do not build all integrations together.
2. Record source terms, attribution, allowed storage, freshness and deletion behavior.
3. Create a short spec using docs/FEATURE_SPEC_TEMPLATE.md with normalized fields and acceptance criteria.
4. Use an adapter and fixture for one provider. Add deduplication and stale-listing behavior.
5. Keep a manual paste flow when provider access or parsing fails.
6. Track provider health and cost before increasing refresh frequency.

## Items that cannot be downloaded into the repository

Provider credentials, business accounts, OAuth approvals, verified sending domains, partner agreements, WhatsApp numbers, user consent and production data must come from the account owner/provider. Do not fabricate them or add placeholder code that pretends an integration is active.

The third-party engineering repositories reviewed for the AI prompt are reference material, not runtime prerequisites. Their takeaways are summarized in AI_ENGINEERING_REPO_REVIEW.md. Do not vendor their source into production.

## Runtime API routing and key status

Checked against backend routes/configuration, `backend/.env`, and provider names in the local encrypted key store. This checks wiring and local configuration, not successful live calls to provider services.

| Integration | Route or adapter in Pathfinder | Local key/config status |
|---|---|---|
| LLM providers (OpenAI, Anthropic, Google/Gemini, OpenRouter, DeepSeek, Groq, Azure Foundry and compatible/local providers) | Yes. Existing AI features use the configurable provider path; key management is exposed in Settings and stored encrypted in the local SQLite database. | No provider keys are currently stored in the local encrypted key table. The `.env` `GEMINI_API_KEY` is blank. Set one provider in Settings or supply the appropriate server configuration before AI calls can use it. |
| Supabase data backend | Adapter exists for selected job/prediction repositories. | Runtime is configured for SQLite; `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` are blank. Not connected to the Supabase account project. |
| GitHub profile/source integration | No active API route or provider adapter found in the current backend source. | `GITHUB_TOKEN` is blank. A token alone would not create the missing integration. |
| Firecrawl job/company discovery | Company research route now issues one bounded search and returns up to ten source-linked HTTPS results. | Firecrawl assistant plugin is connected, but it is separate from the Pathfinder runtime; add a server-side `FIRECRAWL_API_KEY` to enable the route. |
| Greenhouse | `POST /api/v1/opportunities/search` reads public boards selected by the user, normalizes results, and returns source status. | No API key required. Board tokens are supplied per request. This is local code only; not deployed. |
| Lever and Ashby public job boards | Local read-only adapters now accept caller-supplied board slugs. Public listing reads need no provider key. | Coverage is only for supplied boards; check source terms and preserve apply links. No persistence or scheduled refresh yet. |
| Adzuna, LinkedIn, Naukri, Internshala | No general Pathfinder candidate-search adapter. Existing `/jobs` routes accept job descriptions and manage tailoring queue items. | Adzuna needs key and commercial/reuse review. LinkedIn partner access is restricted. Naukri/Internshala general API route remains unverified. |
| Company salary and company facts | No full dossier or salary adapter is implemented. The first search slice can discover public source pages. Adzuna is a documented candidate for salary/vacancy data; official company pages are the proposed source for company facts. | Adzuna key and contract review are absent. No salary provider is configured. |
| Company research credits | No per-user credits or payment flow. Company research and public opportunity search currently use per-IP rate limits; they do not enforce user identity or the legacy API-key/JWT checks used by selected endpoints. | Durable user identity, route authorization, auditable credit ledger, and payment callback/entitlement handling must be built before charging users. A shared API key must not be placed in browser code. |
| Reddit and public review sources | No Pathfinder runtime community-data adapter found. | Reddit Data API is not configured. Quora access/reuse path is unverified. |
| Gmail, Resend, WhatsApp | No outbound delivery adapters/routes found. | No credentials or provider setup configured. |
| Sentry, PostHog | No runtime integration found in the checked backend/frontend path. | Not configured. |
| GSC Wizard | Assistant-side Search Console tools are connected; they are not Pathfinder runtime routes. | GSC Wizard has account access, but no Search Console property is registered yet. |

Keep the distinction between **assistant plugin access** and **Pathfinder runtime access**: a plugin available to Codex cannot be called by the deployed app unless the app has its own adapter, secure server-side credentials, consent/permissions where needed, and a configured deployment environment.
