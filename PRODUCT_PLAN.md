# Pathfinder product plan

**Purpose:** Build one career workspace that helps a person choose a target, understand their current evidence, find relevant opportunities, improve their application, and follow a repeatable plan.

**Status:** Product direction and staged delivery proposal. This plan does not assume external job feeds or hiring probabilities are already available.

## Product direction

Pathfinder should connect five loops:

1. **Understand me** — collect a resume, goals, education and experience, plus optional GitHub and other profile links.
2. **Find a fit** — surface current opportunities with their original source, date, eligibility and a clear explanation of match.
3. **Improve my candidacy** — tailor a resume to a selected role, identify evidence gaps and suggest achievable practice or projects.
4. **Act and learn** — track each application and use outcomes to make future recommendations better.
5. **Research target companies** — understand current roles, pay evidence, hiring process and dated public opinion before choosing where to focus.

The product's edge should be the connected workflow. A job feed or company directory alone is easy to copy. A candidate profile linked to role-specific openings, company evidence, learning steps, application activity and measured outcomes is more useful over time.

### Scope ledger

These are all part of the intended product; a local prototype in one area does not mean the other areas are complete.

| Product area | Current local position | Planned outcome |
|---|---|---|
| Multi-source job discovery | Greenhouse UI; backend adapters for Greenhouse/Lever/Ashby; source-provided compensation in API results | Add localized Lever/Ashby UI inputs and salary display, then supported-source coverage, freshness, normalized openings and explainable matches |
| Company research and targeting | First local Firecrawl search slice and source-linked UI; runtime provider key still needs configuration | Employer facts, supported openings, salary evidence, dated public themes, then role actions in one dossier |
| Role readiness and GitHub evidence | No integrated consented GitHub/profile flow | Evidence-linked strengths/gaps against a selected role and current market; never an uncalibrated hiring probability |
| Roadmaps and repeatable guidance | Three curated paths, verified learning/project resources, browser-local topic/project progress, and links to existing resume, job, company and tracker flows | After accounts and profile/job evidence exist, personalize paths and sync progress; then add bounded weekly next steps with cited reasons |
| Resume building and tailoring | Existing Resume Matcher capability | Keep as one step in the career workflow; preserve source facts and review changes |
| Application tracker and outcomes | Existing tracker; tailoring/manual defaults now use Saved truthfully | Track user-confirmed applied/interview/outcome states and connect them to the role, company and resume version |
| Community intelligence | No runtime connector | Cited, dated, small-sample-aware themes from approved sources; Reddit subject to API terms, Quora deferred |
| Email and WhatsApp | No Pathfinder runtime delivery integration | User-reviewed drafts first, then opt-in delivery with exact approval and delivery status |

### Audience

Start with university students, recent graduates, interns and early-career workers. They share a need for role discovery, tailored applications and guidance, while needing different filters and templates.

School students are a later audience. Design a separate age-appropriate mode after privacy, consent, account and data-retention needs are understood. Keep school students' GitHub, resume and contact details private by default.

## The product journey

A new user should reach a useful result without filling a long form first.

**Choose a goal → add evidence → see a baseline → explore matches → take one next step → record the outcome.**

- Goal: “first backend internship”, “data analyst role”, “return to product management”, or a custom target.
- Evidence: resume upload or builder, education and experience, skills, location and work preferences. GitHub and LinkedIn are optional evidence sources.
- Baseline: role-specific readiness and resume-to-role fit, with reasons and gaps shown.
- Matches: current eligible jobs with source, posted and verified dates, requirements and match explanation.
- Next step: tailor a resume, complete a project milestone, apply, or prepare for a deadline.
- Outcome: saved, applied, interview, offer, rejected or user-defined. User-reported outcomes can improve later calibration.

Every recommendation should lead to a product action. A roadmap item can link to a project or resource, and a job match can open tailoring and create a tracker entry.

Company research is part of that same journey: an employer dossier links verified facts and current openings to role readiness, pay context, a learning path and the user's application tracker.

## Scores and hiring likelihood

### Replace “chance of getting hired” for the first release

Do not present a probability of getting hired in the first release. GitHub activity, an ATS score and a job description do not establish an individual's employment probability. A percentage would imply calibration against representative hiring outcomes that Pathfinder does not have.

Ship two narrower measures instead:

- **Role readiness:** a transparent rubric of evidence for a selected role, such as relevant skills, project evidence, experience, education requirements and interview preparation.
- **Resume match:** how well this specific resume reflects this specific job description. Pathfinder already has deterministic ATS-style keyword, skills, title, section and date checks. Explain that these are document checks, not recruiter or ATS guarantees.

Show evidence coverage and uncertainty. For example, “Good evidence for 6 of 9 listed skills; GitHub profile not connected; posting does not state required experience.” Let the user inspect evidence and fix errors.

Reconsider a hiring probability only after enough consented, representative, outcome-labeled applications exist. Define the outcome and observation window, test calibration by role and user group, compare with a baseline, monitor drift and disclose limits. Never imply that the product measures a person's worth or guarantees an employer decision.

### GitHub evidence

Use GitHub as optional evidence. Ask which account belongs to the user and show what will be read. Extract repositories, languages, README and project descriptions, recent public activity and evidence of completed work. Do not treat commit count as a skill score. Exclude forks or tutorial copies from original-project claims unless the user confirms them.

Let users correct repository relevance and connect each project to skill claims. Private repositories require explicit, scoped authorization. Avoid broad access when public data is enough.

## Opportunity discovery

### Build source coverage in layers

Do not promise “all jobs across all sites.” Coverage depends on each source's access, licensing, freshness and technical stability. Show connected sources and their last-checked times.

1. **Employer-provided feeds and official ATS boards.** Start with a small set of high-quality employers and regions. Normalize title, company, location, remote status, work type, requirements, source URL and timestamps.
2. **RSS and public employer career pages** where access is permitted and stable. Keep source provenance, refresh schedules and removal paths.
3. **User-provided links.** Let a user paste a job URL or description. Extract visible listing details, ask the user to confirm them, and save the listing. Provide manual paste when extraction is blocked or login is required.
4. **Partner sources and licensed aggregators** after validating cost, attribution, redistribution, freshness and permitted use.
5. **Social or “hidden job” discovery** as a later experiment using approved APIs, employer submissions or opt-in channels. Treat social posts as leads until verified.

LinkedIn, Internshala and Naukri should be desired coverage targets, not launch promises. Investigate official APIs, partner programs and terms before committing to an integration. If a permitted feed is unavailable, support user-submitted links and direct users to the source to apply. Do not make the product depend on scraping logged-in pages.

### Job quality and freshness

Each listing needs a source, source identifier, first-seen date, last-checked date, expiration or closure status and duplicate group. Show stale or unverified status. Do not silently keep expired jobs in the main feed.

Rank in stages:

1. Hard filters: role type, location, work authorization and required education or experience.
2. Relevance: skills and responsibilities supported by profile evidence.
3. Quality and freshness: source reliability, posting age and duplicate status.
4. User preferences: company, schedule, compensation when supplied, and remote or hybrid preference.

Present “why this matches” and “what is missing.” Avoid making one mysterious score the only explanation.

## Company research and targeting

Company Research is a first-class product area, not an unfiltered search result page. A user can choose an employer and inspect a source-attributed dossier containing:

- **Company facts:** official name and aliases, official site, business description, headquarters/regions, industry and scale only where a reliable source provides them.
- **Openings:** roles matched to that company from connected official employer boards, licensed aggregators, or user-supplied links. Show source, location, level, first/last checked time and original application link for each opening.
- **Pay context:** salary ranges from the posting itself and aggregate salary data only where a provider contract permits reuse. Preserve currency, pay period, role/title, level, location, observation date, sample size and source. Separate advertised pay from reported pay; show ranges and coverage, never a single guaranteed salary.
- **Hiring and work experience:** dated, cited themes from official hiring pages and permitted public community sources. Display source community, date window, sample count, common themes and disagreement. Mark personal posts as anecdotes; do not collapse them into an authoritative employer score.

Use an employer identity record with aliases so listings from different sources can be joined without merging similarly named organizations. Each dossier section has its own source coverage and freshness. A company may have current openings and no salary data, or salary data and too few public opinions for a useful summary.

“All openings across the web” is not a promise Pathfinder can make. The interface should say which source connectors were searched and when. LinkedIn, Internshala and Naukri remain targets that require an approved API, partner feed or other documented access path. A user's pasted public job link is a supported fallback; do not use login cookies or scrape gated pages. Reddit themes require approved Data API access and removal/attribution handling. Keep Quora out until its permitted access and reuse route is established.

### Company dossier integrity rules

1. Keep provenance for every factual statement: source URL/provider, retrieval or publication date, geography, observation type and verification state.
2. Do not call review-site anecdotes representative of all employees or candidates. Show disagreement and sample size; suppress a summary when coverage is too small.
3. Do not combine salary currencies, annual/monthly/hourly periods, levels or geographies without an explicit normalization rule and original values.
4. Keep open-job requirements separate from company-wide claims. One job posting does not establish the employer's universal policy.
5. Let users open the original source and report outdated, mismatched or inappropriate material.

## Guided roadmaps and repeatable routines

roadmap.sh is a useful reference for browseable role-specific learning paths, connected topics and project tracks. Pathfinder should add personalization and job-market context without copying its content or assuming one path fits every person.

### Roadmap structure

A roadmap is a graph of learning nodes with prerequisites. Each node has an outcome in plain language, estimated effort, prerequisites, a practice or project artifact, optional resources with publisher/level/cost/language/last-reviewed date, completion evidence, and role skills it supports.

Start with five curated tracks based on target-user interviews, such as frontend, backend, data analyst, QA automation and product/design. Keep school guidance separate until its experience and safeguards are designed.

Use an editorially reviewed catalog first. AI can select and sequence known nodes based on the person's available time and evidence. It should not invent resources or present unreviewed paths as authoritative. Generated paths should link to catalog items and explain why the order changed.

### Weekly action plan

Combine the user's role, deadline, available time, resume gaps, saved jobs and roadmap progress. Keep the plan short enough to act on:

- one high-value learning or portfolio task
- one application task tied to a live listing
- one preparation or follow-up task when relevant

Let users set weekly hours and pause or reorder actions. Respect closing dates and distinguish urgent work from long-term learning. Do not add a task just to fill a quota.

## Public community opinion and resources

Reddit and Quora can reveal questions, experiences and common complaints. They are not representative hiring datasets, verified career advice or proof that a route causes success.

- Do not depend on Reddit or Quora for the MVP.
- If added later, use authorized APIs or licensed sources and observe source terms, rate limits, attribution and deletion requirements.
- Summarize themes with links, dates, community names and sample context. Show disagreement and label anecdotal reports.
- Do not infer hiring probability or rank a user from posts.
- Do not train models on community content without the applicable rights and permission.
- Treat Quora as low priority until a clear permitted access method exists.

The first resource catalog should use documented official sources, universities, maintainers, reputable educators and direct employer information. Community posts can add a clearly labeled “people report” layer later.

## Application workflow

1. Save a job or paste its description.
2. Show fit, requirements and missing evidence.
3. Tailor a copy of the resume using the current Resume Matcher workflow.
4. Show a diff and preserve source facts. Reject invented experience, skills, dates or numbers.
5. Draft a cover letter or application answers if useful.
6. Let the user review and edit everything.
7. The user applies on the employer's site, or uses an authorized integration when one exists.
8. Record the actual submission date, source and status. Do not mark as applied before confirmation.
9. Offer reminders and interview preparation tied to that application.

Add email or WhatsApp automation later. Sending needs explicit permission, a preview, approval, an audit record and a revoke/disconnect path. Keep “drafted,” “approved,” “sent” and “confirmed” as different states. Avoid automated applications that violate a source's terms or submit unreviewed claims.

## Scope decisions

| Feature | Recommendation | Reason |
|---|---|---|
| Resume build, parse and tailor | Keep and connect | Existing project strength |
| Per-job ATS and writing feedback | Keep, explain narrowly | Useful when tied to one job |
| GitHub evidence | Add as optional profile source | Valuable for technical roles, weak as a standalone predictor |
| Live hiring probability | Defer until calibrated outcomes exist | No outcome dataset today |
| Role readiness rubric | Add | Transparent and actionable before outcome modeling |
| Multi-source job feed | Add in stages | Each source needs permitted access and quality checks |
| Direct LinkedIn/Naukri/Internshala scraping | Remove from plan | Fragile and creates dependency outside Pathfinder's control |
| User-pasted job URL/text | Add early | Useful without source integrations |
| Roadmaps | Add after opportunity basics | Differentiating when tied to real roles and gaps |
| Reddit/Quora sentiment | Defer; Reddit first only with approved access | Anecdotal and noisy |
| Company research and targeting | Add across discovery and guidance phases | Unifies verified company facts, openings, salary evidence and carefully labeled public opinion |
| Auto-apply | Defer; review-first drafts first | Submission errors can harm users |
| Gmail/WhatsApp | Later opt-in channels | Useful after discovery and application state are reliable |
| Recruiter marketplace | Defer | Requires employer supply, privacy controls and operational trust |
| School-student mode | Defer | Needs dedicated youth privacy and product design |

## Delivery plan

### Phase 0 — unify the existing app

**Goal:** Make the current product feel like one workflow.

- Audit the root Resume Matcher frontend and nested Resume-Matcher repository. Decide which is maintained and define their boundary before adding duplicate resume flows.
- Connect dashboard → create/upload resume → tailor against job text → review changes → save tailored copy → track application.
- Add target-role setup with education level, experience, location, work type and time available.
- Make source facts and consent visible when profile links are connected.
- Persist profile ownership and records per user before collecting more sensitive career history.
- Label current ATS scores as checks against a supplied job description. Keep resume parsing quality separate.

**Done when:** A test user completes the flow and can find the tailored copy and application record later, with no invented resume facts.

### Phase 1 — profiles, job records, company targeting and manual discovery

**Goal:** Give users useful matches without promising broad platform coverage.

- Define user profile, consented profile connections, normalized job, source, saved job and match records.
- Add paste-URL and paste-text job import with user confirmation.
- Add a small number of permitted official board/feed adapters.
- Create a company identity and source registry, then show openings from connected boards with clear coverage.
- Start company dossiers with facts from official company sources and salary ranges attached to individual permitted job postings. Add aggregate salary APIs only after coverage and reuse terms are confirmed.
- Deduplicate, expire stale postings and provide source/last-checked labels.
- Add hard filters, skill relevance and match explanations.
- Build an initial “Jobs for you” view and save/ignore/apply actions.

**Done when:** Every shown job has traceable source and freshness, users can correct parsed details, and irrelevant or closed matches can be reported.

### Phase 2 — application loop and company insights

**Goal:** Make applying and learning from results reliable.

- Tailor from a selected match, show before/after, allow edits and save a new resume version.
- Add tracker states: draft, ready, submitted, interview, offer, rejected and withdrawn.
- Track date and submission route. Support user-confirmed updates.
- Generate a weekly digest from real pending tasks and deadlines.
- Measure match saves, tailoring completion, confirmed applications and user-reported outcomes.
- Add salary distributions and historical context from an approved data provider; preserve role, level, location, currency, period, sample size and observation date.
- Add public reputation/hiring themes only after source access, attribution, removal handling and minimum-sample rules are implemented. Reddit is a candidate source; Quora remains deferred.

**Done when:** An application has an auditable path from source listing to tailored version to user-confirmed outcome.

### Phase 3 — role guidance

**Goal:** Turn skill gaps into a manageable learning plan.

- Curate five initial role graphs with prerequisites and projects.
- Map nodes and resources to skills in job descriptions.
- Personalize order by user evidence, selected role and available hours.
- Let users mark progress and attach evidence.
- Add a weekly plan with a limited number of actions.

**Done when:** Users can see why a task is recommended and how it supports their target role.

### Phase 4 — GitHub evidence and stronger market context

**Goal:** Improve technical-role guidance with public project evidence and a real job corpus.

- Add optional GitHub OAuth or public profile import with scoped access.
- Parse repository metadata and README content; let users confirm relevant projects.
- Build role/skill demand summaries from current, deduplicated listings. Publish sample sizes and date windows.
- Compare user evidence with market demand by role, location and level.
- Use readiness and resume fit alongside market demand. Do not call the combined view a hiring probability.
- Evaluate false matches, stale listings and unequal outcomes across cohorts.

**Done when:** The user can inspect evidence behind each recommendation and market summaries state coverage and freshness.

### Phase 5 — channels and community signals

**Goal:** Add reach after core records and recommendations are dependable.

- Evaluate WhatsApp Business and email providers, costs and consent flows.
- Add opt-in alerts with frequency controls and unsubscribe.
- Pilot employer-submitted roles and recruiter search with private-by-default profiles.
- Consider Reddit themes after authorized access and sourcing workflow are confirmed.
- Keep Quora out until a viable permitted content source is identified.

### Phase 6 — calibrated outcome estimates (optional research)

Begin only if enough valid outcome data has accrued and users consent to its use. Define “hired,” its observation window and the population the result applies to. Test calibration and subgroup performance. If evidence is insufficient, keep the readiness rubric and do not display a probability.

## Data and service shape

Keep records separate so features can grow without coupling everything to one AI call:

- **Profile:** owner, education/work context, target roles, preferences and timestamps.
- **Profile connection:** provider, scopes, consent time, refresh time and revoke state.
- **Evidence:** claim, source (resume/GitHub/user-confirmed), confidence and last verified.
- **Job source:** provider, access mode, refresh schedule and terms review date.
- **Job:** normalized fields, source pointer, timestamps, quality state and duplicate group.
- **Match:** profile/job version, rubric version, reasons, missing requirements and user feedback.
- **Resume version:** master or tailored copy, job reference, edit diff and export location.
- **Application:** job, resume version, status history, user confirmation and notes.
- **Roadmap node/progress:** role graph version, prerequisites, evidence and user progress.
- **Recommendation:** reason, linked action, due date, state and generation inputs.

Keep model output separate from user facts. Save model/provider and rubric version to explain scores later. Use background workers for listing refreshes and long AI jobs. A database record should be the source of truth for status, with retries that cannot create duplicate applications.

## Fit with this workspace

The repository already contains Next.js pages for dashboard, resume wizard, tailoring, queue and tracker. The FastAPI backend has resume, job, applications, ATS, writing and related routers, along with resume parsing, ATS-style checks, tailoring, interview preparation and background job patterns.

Start by mapping data flow and reuse, not by adding another resume engine or migrating infrastructure. The current ATS score is deterministic and specific to one resume and job description. The inspected backend job queue is in-process, so it is a pattern to evolve, not a durable distributed worker.

The nested Resume-Matcher directory appears to be a separate repository. Compare it with the root frontend before deciding whether to embed, link, fork or retire either path. Keep one canonical resume model and version history.

## Success measures

- Time from onboarding to first relevant saved match.
- Share of matches users mark relevant, by source and role.
- Share of imported listings confirmed active.
- Tailored resume completion and edit acceptance.
- User-confirmed applications per active user.
- Interview rate among users who voluntarily report outcomes, with sample size and cohort context.
- Roadmap actions completed and return usage.
- Trust signals: corrections, dismissals, stale reports, opt-outs and deletion requests.

Do not optimize for applications sent alone. High volume can mean poor fit or unwanted automation.

## Open questions for discovery

1. Which audience and geography should lead? Suggested start: Indian university students and recent graduates, then early-career professionals.
2. Which five roles matter most for the first roadmaps?
3. Which job sources offer stable, permitted access at an acceptable cost?
4. Should the product be web-first with mobile and WhatsApp alerts later?
5. What is the preferred identity and data ownership model across the root app and nested repository?
6. Can a small group of students and professionals test match relevance before broad connector work?

## Turning this plan into engineering work

Use the feature spec template in docs/FEATURE_SPEC_TEMPLATE.md for work that crosses screens, backend contracts, user data or providers. Each feature should name its user outcome, acceptance criteria, data source, owner, failure states, verification and rollout/disable path. Split it into reviewable slices. Routine UI or bug fixes can use a compact task description.

Keep current behavior and future intent separate. ARCHITECTURE.md is the cross-workspace map; backend/ARCHITECTURE.md describes the current backend; docs/ARCHITECTURE_TARGET.md gives the proposed end-to-end system boxes, boundaries, data flow, provider shortlist and delivery gates. PREREQUISITES.md records local setup and the external accounts/permissions each integration requires. Record lasting decisions on data ownership, source access, provider scopes, job lifecycle or queue/infrastructure in docs/adr/ using the provided template. Mark a decision as accepted only after the owner agrees. Update product and architecture documents when the accepted implementation changes behavior.

## References

- [Hopin public mechanism report](COMPETITOR_MECHANISMS.md)
- [roadmap.sh](https://roadmap.sh/) — Firecrawl reviewed 30 pages, including role roadmaps, project tracks, topic pages and its public API roadmap path.
- [Reddit Data API terms](https://redditinc.com/policies/data-api-terms) — review again before implementation, especially for commercial use, content rights and limits.
- Current workspace routes, backend services, routers and repositories.

The roadmap.sh crawl supports using role-specific paths and project tracks as a design reference. It does not establish that Pathfinder should copy its content or exact design. Community posts should not be treated as training material or representative hiring evidence by default. Quora access and reuse require a separate review.

## API and service shortlist

The directory at [Free APIs](https://free-apis.github.io/#/) is a discovery index derived from the Public APIs repositories. It is useful for finding candidates, but an entry in the directory is not a guarantee of uptime, free commercial use, data quality, permission to republish, or a supported service-level agreement. Before adopting an entry, check the provider's own current documentation, terms, data license, rate limits, geographic coverage, freshness, and whether a key is required. Keep an internal source registry so a provider can be disabled without rewriting the product.

### Recommended first stack

| Need | Pick | Use it for | Decision |
|---|---|---|---|
| Existing app data and identity | Existing SQLite locally; Supabase Auth/Postgres/Storage in deployed mode | User profiles, resumes, jobs, saved matches, applications and roadmap progress | Keep the current provider abstraction. Establish per-user ownership before collecting profile connections. |
| Background work | Supabase Queues/pgmq if Supabase is the production database | Job refreshes, resume parsing, match generation and scheduled digests | Prefer this for the first durable queue if already using Supabase. The inspected prediction worker is in-process today. |
| Website and job-page retrieval | Firecrawl API | Fetch a user-submitted public job URL, extract readable text/fields, crawl an employer careers site that permits it, and refresh the company pages Pathfinder has approved | Use as a retrieval tool behind source rules. It does not grant permission to copy or republish a site's content. Keep manual paste fallback. |
| Candidate code evidence | GitHub REST API, with public unauthenticated reads where sufficient and OAuth only for opted-in features | Public profile/repository metadata, README and project references | Ask the user to confirm relevance. Do not use commit volume as a proxy for employability. |
| Job listings from employer systems | Greenhouse Job Board API, Lever Postings API and Ashby Public Job Posting API | Read public listings for a known employer board and link to the employer apply page | Strong first connectors. These expose board-specific listings, not a universal global job search. Start with opted-in company boards. |
| Cross-company search dataset | Adzuna API, subject to account approval and commercial/redistribution review | Search listings and possibly salary/market aggregates where its contract allows | Evaluate coverage for India and internships before committing. Make provider attribution and source links visible. |
| Company directory facts | Official company about/careers pages first; evaluate OpenCorporates or comparable registries for legally available entity facts | Confirm company identity, aliases, official domains and published facts | Coverage is jurisdiction-dependent. Do not infer current hiring, culture or salary from a directory record. |
| Company salary context | Adzuna salary, histogram and historical endpoints; salary stated in current permitted job postings | Show ranges/trends by title and location with source, currency, period, date and sample coverage | Adzuna documents salary and vacancy endpoints and requires an API key. Verify India/role coverage and reuse terms before product use. |
| Public workplace/candidate themes | Reddit Data API if approved; official hiring pages; user-provided public URLs | Dated themes and cited anecdotes about interview process or work experience | Reddit's Data API terms govern access and use. Quora has no verified access path in this plan. Never present posts as representative employer ratings. |
| Role and skill vocabulary | ESCO API for international skill/occupation identifiers; O*NET Web Services only for US occupation data | Normalize role and skill names across job descriptions and roadmap nodes | Use as reference vocabulary, not as a replacement for local India-specific role review. |
| AI tasks | Existing backend provider abstraction | Resume/job extraction, grounded match explanations, tailoring drafts, interview practice, and message drafting | Keep providers swappable. Use typed output schemas, short inputs and user review. Store provider/model and prompt version for explainability. |
| Product email | Resend API for Pathfinder account and notification email | Sign-in/verification, digests and reminders sent by Pathfinder | Use only for app-owned email. Separate this from sending application email as the user. |
| User-authorized application email | Gmail API with the narrow gmail.send permission if approved for the product | Send an application or referral draft from the user's mailbox after preview and explicit approval | Later phase. Start with generated draft plus copy/open-email action. Keep send state and approval record. |
| WhatsApp notifications | Meta WhatsApp Business Cloud API | Opt-in reminders and job alerts from a business number | Later phase. Confirm current opt-in, template, delivery and messaging rules before launch. WhatsApp chat is a delivery channel, not the product database. |
| Error monitoring | Sentry for Next.js and FastAPI | Capture exceptions and release regressions | Add before broad beta; scrub resume text, tokens and message bodies from events. |
| Product analytics | PostHog | Funnels such as onboarding → first match → tailor → confirmed application | Instrument only necessary events. Do not send resume, job-description or private profile content as analytics properties. |
| Search | PostgreSQL full-text search first | Search normalized public job records and curated resources | Add a separate vector or search service only after measured relevance or scale needs justify it. |
| Roadmap content | Pathfinder-owned reviewed catalog, optionally linked to official external resources | Roadmap nodes, prerequisites, project prompts, estimated effort and quality metadata | Do not rely on roadmap.sh scraping or an unverified public API. Build a small, versioned graph and link out. |
| Website content and releases | Git-backed Markdown/MDX plus GitHub Actions | Version homepage copy, FAQs, guides and resource pages, run checks and publish through the deployment provider | Add a headless CMS only if non-technical editors need it. Keep product data and marketing content separate. |

Official references:

- [Free APIs directory](https://free-apis.github.io/#/) and its [source project](https://github.com/Free-APIs/Free-APIs.github.io)
- [Firecrawl scrape API](https://docs.firecrawl.dev/features/scrape) and [crawl API](https://docs.firecrawl.dev/features/crawl)
- [GitHub REST API](https://docs.github.com/en/rest) and [GitHub Apps](https://docs.github.com/en/apps/creating-github-apps)
- [Greenhouse Job Board API](https://developers.greenhouse.io/job-board.html)
- [Lever Postings API](https://github.com/Lever/postings-api)
- [Ashby Public Job Posting API](https://developers.ashbyhq.com/docs/public-job-posting-api)
- [Adzuna API overview](https://developer.adzuna.com/overview)
- [ESCO Web Service API](https://esco.ec.europa.eu/en/use-esco/use-esco-services-api/esco-web-service-api)
- [Supabase Auth](https://supabase.com/docs/guides/auth), [database](https://supabase.com/docs/guides/database/overview), and [Queues](https://supabase.com/docs/guides/queues)
- [Gmail API authorization scopes](https://developers.google.com/workspace/gmail/api/auth/scopes)
- [Resend API reference](https://resend.com/docs/api-reference)
- [Meta WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/)
- [Sentry for Next.js](https://docs.sentry.io/platforms/javascript/guides/nextjs/) and [Sentry for FastAPI](https://docs.sentry.io/platforms/python/integrations/fastapi/)
- [PostHog product analytics](https://posthog.com/docs/product-analytics)
- [GitHub Actions](https://docs.github.com/en/actions) for automated checks and release workflows
- [Reddit Data API terms](https://redditinc.com/policies/data-api-terms)

### Hiring-platform availability found in this review

| Requested source | What the public API evidence supports | Pathfinder approach |
|---|---|---|
| Greenhouse employer boards | A public board API serves a specific employer's published jobs | Connect an allowlisted set of employer boards; send the user to the employer's apply page. |
| Lever employer boards | Public postings API supports listings for a named company board | Add as an employer-level connector. Do not assume it gives global search or arbitrary third-party application permissions. |
| Ashby employer boards | Public Job Posting API serves an organization's published jobs | Add as an employer-level connector and honor listed/public visibility. |
| Adzuna | Registered developer API offers job-ad search and labor-market data endpoints | Test India, internships, duplicate behavior, cost and display rights before inclusion. |
| LinkedIn | The official Job Posting API is for authorized partners posting jobs for customers; the current overview says new partnerships are not being accepted and points applicants to Apply Connect access. It does not establish a public third-party job-search API for Pathfinder. | Do not plan direct feed or automated apply. Recheck partner access later; accept user-submitted links and open LinkedIn to apply. |
| Naukri | A Greenhouse partner page describes employer-side publishing/synchronization with Naukri. That is not evidence of a general candidate-side search API. | Treat public job-search API access as unverified. Contact Naukri/approved partners before any integration. |
| Internshala | This review did not find a documented general-purpose public job-search API in official developer materials. Absence from search is not proof that no private partner route exists. | Ask Internshala about partner/feed access. Until confirmed, use user-submitted job links/text and send users to Internshala to apply. |

The API distinctions above were checked against [Greenhouse's Job Board API](https://developers.greenhouse.io/job-board.html), [Lever's API documentation](https://github.com/Lever/postings-api), [Ashby's public API](https://developers.ashbyhq.com/docs/public-job-posting-api), [Adzuna salary data](https://developer.adzuna.com/docs/salary) and [historical salary docs](https://developer.adzuna.com/docs/historical), [LinkedIn's Job Posting API overview](https://learn.microsoft.com/en-us/linkedin/talent/job-postings/api/overview), the [Greenhouse/Naukri employer integration page](https://integrations.greenhouse.com/partners/naukri), and [Reddit's Data API terms](https://redditinc.com/policies/data-api-terms). Availability and terms can change. Recheck before building a connector.

### How to use Firecrawl in Pathfinder

Use Firecrawl for the bounded retrieval tasks it is good at:

1. A user pastes a public job URL. Fetch the page, extract title/company/location/requirements/apply URL and ask the user to confirm the parsed listing.
2. An approved employer career page is registered in the source catalog. Refresh pages on a controlled schedule, detect changed or removed listings, and preserve source and timestamps.
3. A user asks for a summary of a public company or resource page. Retrieve a small number of pages and return linked citations and retrieval dates.
4. A maintainer requests an admin preview of a source. Show extracted content and page errors before enabling the connector.

Do not turn a general-purpose crawler into an unbounded scraper of every hiring portal. Firecrawl handles retrieval mechanics; it does not solve provider permission, content reuse rights, source correctness, duplicate jobs or freshness by itself. Use user confirmation and a source-specific allowlist.

### Write and send email or WhatsApp messages

Keep writing and delivery as separate steps:

1. **Draft:** An AI provider creates a short message using confirmed resume facts, job details and the user's purpose.
2. **Check:** Show the exact recipient, message, attachments and facts used. Flag unsupported claims for removal.
3. **Approve:** The user edits and explicitly approves.
4. **Deliver:** The chosen provider sends, or the user copies/opens the destination app.
5. **Record:** Save approved text, provider, timestamp, delivery status and any failure. Do not claim an application was submitted just because a message was drafted or sent.

Use Resend for Pathfinder-owned mail such as reminders. Use Gmail's user-authorized send permission only for user-approved application mail. Use WhatsApp Cloud API for opted-in business notifications, with current Meta requirements checked during implementation. Do not use one provider or permission interchangeably for these jobs.

## Additional product enhancements

1. **Opportunity inbox:** one normalized feed with source/date labels, filters, saved/hidden state and stale/duplicate reporting.
2. **Fit explanation:** separate job requirements into matched evidence, partial evidence and missing evidence, each linked to resume or profile evidence.
3. **Application packet:** keep the selected job, tailored resume, cover letter, answers, submission link and follow-up date together.
4. **Personal cadence:** a user-controlled weekly schedule that can repeat a search, learning block, application review and follow-up routine.
5. **Resource quality record:** identify who published each learning resource, when it was checked, cost, duration, language and whether it still works.
6. **Market snapshot:** summarize only the job listings Pathfinder actually knows about, by source, role, location, level and time window. Display sample size and data gaps. Do not label this a total market census.
7. **Explainable profile connections:** per-provider permissions, refresh status, what evidence was read, disconnect action and delete/export path.
8. **Company preparation page:** a user's saved target company, current open roles, official interview/recruiting links, user notes and clearly sourced public community themes when available.
9. **Outcome feedback:** invite users to record interview or rejection outcomes and what helped. Make it optional and explain how aggregated, de-identified data may improve the product.
10. **Operational admin view:** see connector health, last successful refresh, parse failures, expired listings, queue lag and AI/provider spend without exposing full resume content.

## Build order for external integrations

1. Establish profile ownership and the unified job/application schema.
2. Add paste-job URL/text, Firecrawl extraction, confirmation and a manual fallback.
3. Connect a few Greenhouse, Lever or Ashby company boards and test listing quality.
4. Evaluate Adzuna access for Indian listings and document cost, coverage and display rights.
5. Add the reviewed roadmap/resource catalog, then connect job skill gaps to roadmap nodes.
6. Add GitHub profile evidence and user review.
7. Add Resend for app-owned notifications and Sentry/PostHog for operations and product learning.
8. Add Gmail send or WhatsApp only after the draft/approval/state workflow has been proven.
9. Revisit LinkedIn, Naukri and Internshala through partner channels when their access route is confirmed.

Do not register for every free API at once. Each extra provider increases maintenance, account setup, privacy review and support work. A small set of working connectors with accurate source labels is more valuable than a long directory of flaky integrations.
