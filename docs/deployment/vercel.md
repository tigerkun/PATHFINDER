# Vercel deployment

Pathfinder has a Next.js frontend and a FastAPI backend. Deploy them as separate projects from the same repository.

## Frontend

Create a Vercel project with root directory `frontend` and the Next.js preset. Set `BACKEND_ORIGIN` to the deployed backend origin, without `/api`. The existing Next.js rewrite forwards `/api/*` to that origin. Vercel builds now fail with a clear message when the origin is absent. Local development still defaults to `http://127.0.0.1:8000`.

## Backend

Create a second project with root directory `backend`. Vercel detects the FastAPI application in `app/main.py` and dependencies in `requirements.txt`. Review the build output before publishing. The current dependency set includes document processing and browser tooling, so bundle size and runtime compatibility still need verification.

Use persistent database storage for a hosted application. The local SQLite default is unsuitable for ephemeral function storage. The repository has database adapters, but hosted database configuration and migration readiness remain to be verified. Background work and file storage also need a hosted-runtime review before production use.

Configure provider values in the hosting environment using the variable names in `PREREQUISITES.md`. Do not upload the local `.env` file. Configure each deployment environment separately.

## Verification

Check `/api/v1/health` on the backend, then verify the frontend’s proxied API and a user-initiated opportunity search. Verify persistence across instances before treating the deployment as production ready.

## References

- [Vercel monorepos](https://vercel.com/docs/monorepos)
- [Vercel FastAPI deployment](https://vercel.com/docs/frameworks/backend/fastapi)
