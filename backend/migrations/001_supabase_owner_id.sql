-- Additive Supabase Auth owner_id migration for Pathfinder.
-- App tables live in schema `pathfinder_app` (verified via Supabase list_tables).
-- Review and run in Supabase SQL Editor after backing up your database.

ALTER TABLE IF EXISTS pathfinder_app.resumes ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE IF EXISTS pathfinder_app.jobs ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE IF EXISTS pathfinder_app.improvements ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE IF EXISTS pathfinder_app.tailoring_previews ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE IF EXISTS pathfinder_app.applications ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE IF EXISTS pathfinder_app.queue_items ADD COLUMN IF NOT EXISTS owner_id UUID;

CREATE INDEX IF NOT EXISTS idx_pf_resumes_owner_id ON pathfinder_app.resumes (owner_id);
CREATE INDEX IF NOT EXISTS idx_pf_jobs_owner_id ON pathfinder_app.jobs (owner_id);
CREATE INDEX IF NOT EXISTS idx_pf_improvements_owner_id ON pathfinder_app.improvements (owner_id);
CREATE INDEX IF NOT EXISTS idx_pf_tailoring_previews_owner_id ON pathfinder_app.tailoring_previews (owner_id);
CREATE INDEX IF NOT EXISTS idx_pf_applications_owner_id ON pathfinder_app.applications (owner_id);
CREATE INDEX IF NOT EXISTS idx_pf_queue_items_owner_id ON pathfinder_app.queue_items (owner_id);

-- Enable Row-Level Security (RLS) so Supabase client queries are owner-scoped.
-- FastAPI service-role connections bypass RLS and enforce owner_id in application code.
ALTER TABLE IF EXISTS pathfinder_app.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS pathfinder_app.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS pathfinder_app.improvements ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS pathfinder_app.tailoring_previews ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS pathfinder_app.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS pathfinder_app.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS pathfinder_app.queue_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.predictions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'pathfinder_app' AND tablename = 'resumes' AND policyname = 'resumes_owner_all') THEN
    CREATE POLICY resumes_owner_all ON pathfinder_app.resumes FOR ALL
      USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'pathfinder_app' AND tablename = 'jobs' AND policyname = 'jobs_owner_all') THEN
    CREATE POLICY jobs_owner_all ON pathfinder_app.jobs FOR ALL
      USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'pathfinder_app' AND tablename = 'improvements' AND policyname = 'improvements_owner_all') THEN
    CREATE POLICY improvements_owner_all ON pathfinder_app.improvements FOR ALL
      USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'pathfinder_app' AND tablename = 'tailoring_previews' AND policyname = 'tailoring_previews_owner_all') THEN
    CREATE POLICY tailoring_previews_owner_all ON pathfinder_app.tailoring_previews FOR ALL
      USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'pathfinder_app' AND tablename = 'applications' AND policyname = 'applications_owner_all') THEN
    CREATE POLICY applications_owner_all ON pathfinder_app.applications FOR ALL
      USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'pathfinder_app' AND tablename = 'queue_items' AND policyname = 'queue_items_owner_all') THEN
    CREATE POLICY queue_items_owner_all ON pathfinder_app.queue_items FOR ALL
      USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
  END IF;
END $$;
