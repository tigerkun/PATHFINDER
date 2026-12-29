'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';

import { Button, buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageFrame } from '@/components/ui/page-frame';
import { PageHeader } from '@/components/ui/page-header';
import { reviewReadiness, type ReadinessResponse } from '@/lib/api/readiness';
import { useTranslations } from '@/lib/i18n';
import { catalog } from '@/lib/roadmaps/catalog';
import { suggestRoadmapTopics } from '@/lib/roadmaps/suggestions';
import { createWeeklyPlan, readWeeklyPlan, writeWeeklyPlan } from '@/lib/weekly-guidance/plan';
import { PublicProjectEvidence } from '@/components/readiness/public-project-evidence';
import type { PublicProject } from '@/lib/api/project-evidence';
import { PersonalRoadmap } from '@/components/readiness/personal-roadmap';
import { MarketSnapshot } from '@/components/readiness/market-snapshot';
import { getApplicationDetail } from '@/lib/api/tracker';

type Evidence = { skill: string; description: string };

const roleRequirements: Record<string, string[]> = {
  'Backend developer': ['Python', 'SQL', 'REST APIs', 'Testing', 'System design'],
  'Frontend developer': ['TypeScript', 'React', 'HTML', 'CSS', 'Testing'],
  'Data engineer': ['Python', 'SQL', 'Data pipelines', 'Data modeling', 'Testing'],
  'Software engineer': ['Data structures', 'Git', 'Testing', 'System design'],
};

export default function ReadinessPage() {
  const { t } = useTranslations();
  const [role, setRole] = useState('');
  const [requirements, setRequirements] = useState('');
  const [evidence, setEvidence] = useState<Evidence[]>([{ skill: '', description: '' }]);
  const [result, setResult] = useState<ReadinessResponse | null>(null);
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [planError, setPlanError] = useState(false);
  const [applicationReference, setApplicationReference] = useState<string | null>(null);
  const [referenceUnavailable, setReferenceUnavailable] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selectedRole = params.get('role');
    if (selectedRole) setRole(selectedRole.slice(0, 120));
    const applicationId = params.get('application');
    if (!applicationId) return;
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(applicationId)) {
      setReferenceUnavailable(true);
      return;
    }
    let cancelled = false;
    getApplicationDetail(applicationId)
      .then((application) => {
        if (cancelled) return;
        const role = application.role?.slice(0, 120);
        if (role) setRole((current) => current || role);
        if (application.job_content)
          setApplicationReference(application.job_content.slice(0, 30000));
        else setReferenceUnavailable(true);
      })
      .catch(() => {
        if (!cancelled) setReferenceUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function editEvidence(index: number, field: keyof Evidence, value: string) {
    setEvidence((items) =>
      items.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setPlanError(false);
    setResult(null);
    const skills = requirements
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
    const entries = evidence
      .map((item) => ({ skill: item.skill.trim(), description: item.description.trim() }))
      .filter((item) => item.skill || item.description);
    const projectEvidence = projects.flatMap((project) => [
      ...(Object.keys(project.languages ?? {}).length
        ? Object.keys(project.languages ?? {})
        : project.language
          ? [project.language]
          : []
      ).map((language) => ({
        skill: language,
        description:
          `GitHub language metadata: ${project.name} (${project.url}); proficiency unverified.`.slice(
            0,
            500
          ),
      })),
      ...(project.structure?.tests
        ? [
            {
              skill: 'Testing',
              description: `Test-named files found in ${project.url}; execution unverified.`,
            },
          ]
        : []),
    ]);
    if (
      !role.trim() ||
      !skills.length ||
      skills.length > 30 ||
      skills.some((skill) => skill.length > 120) ||
      entries.some((item) => !item.skill || !item.description)
    ) {
      setError(t('readiness.validation'));
      return;
    }
    setLoading(true);
    try {
      setResult(
        await reviewReadiness({
          role: role.trim(),
          requirements: skills,
          evidence: [...entries, ...projectEvidence].slice(0, 30),
        })
      );
    } catch {
      setError(t('readiness.failed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageFrame>
      <PageHeader className="p-6 md:p-6">
        <PageHeader.Back href="/dashboard">{t('common.back')}</PageHeader.Back>
        <PageHeader.Title>{t('readiness.title')}</PageHeader.Title>
        <PageHeader.Subtitle>{t('readiness.subtitle')}</PageHeader.Subtitle>
      </PageHeader>
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Link href="/weekly-plan" className="text-sm font-semibold underline underline-offset-4">
          {t('weeklyPlan.title')}
        </Link>
        <p className="text-sm text-ink-soft">{t('readiness.note')}</p>
        <p className="text-sm text-ink-soft">{t('readiness.matchNote')}</p>
        {applicationReference && (
          <Card className="border border-ink bg-paper">
            <details>
              <summary className="cursor-pointer font-semibold">
                {t('readiness.applicationReference')}
              </summary>
              <p className="mt-3 text-sm text-ink-soft">
                {t('readiness.applicationReferenceNote')}
              </p>
              <div className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap text-sm">
                {applicationReference}
              </div>
            </details>
          </Card>
        )}
        {referenceUnavailable && (
          <p role="status" className="text-sm text-ink-soft">
            {t('readiness.applicationReferenceUnavailable')}
          </p>
        )}
        <PublicProjectEvidence
          onProjects={(found) => {
            setProjects(found);
            setResult(null);
          }}
          disabled={loading || evidence.length >= 30}
          onAdd={(entry) => {
            setEvidence((items) =>
              items.length === 1 && !items[0].skill && !items[0].description
                ? [entry]
                : [...items, entry].slice(0, 30)
            );
            setResult(null);
          }}
        />
        <Card className="border border-ink bg-paper">
          <form className="grid gap-6" onSubmit={submit} onChangeCapture={() => setResult(null)}>
            <label className="grid gap-2 text-sm font-semibold">
              Start with a role template
              <select
                className="border border-ink bg-white p-3 text-ink"
                value=""
                disabled={loading}
                onChange={(event) => {
                  const selected = event.target.value;
                  if (!roleRequirements[selected]) return;
                  setRole(selected);
                  setRequirements(roleRequirements[selected].join('\n'));
                }}
              >
                <option value="">Choose a role</option>
                {Object.keys(roleRequirements).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              {t('readiness.role')}
              <Input
                value={role}
                maxLength={120}
                onChange={(event) => setRole(event.target.value)}
                disabled={loading}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              {t('readiness.requirements')}
              <textarea
                className="min-h-28 border border-ink bg-white p-3 text-ink focus-visible:outline-primary"
                value={requirements}
                maxLength={4000}
                onChange={(event) => setRequirements(event.target.value)}
                disabled={loading}
              />
            </label>
            <fieldset className="grid gap-3">
              <legend className="mb-2 text-sm font-semibold">{t('readiness.evidence')}</legend>
              {evidence.map((item, index) => (
                <div key={index} className="grid gap-2 border border-ink p-3">
                  <label className="grid gap-1 text-sm">
                    {t('readiness.skill')} {index + 1}
                    <Input
                      value={item.skill}
                      maxLength={120}
                      onChange={(event) => editEvidence(index, 'skill', event.target.value)}
                      disabled={loading}
                    />
                  </label>
                  <label className="grid gap-1 text-sm">
                    {t('readiness.description')} {index + 1}
                    <Input
                      value={item.description}
                      maxLength={500}
                      onChange={(event) => editEvidence(index, 'description', event.target.value)}
                      disabled={loading}
                    />
                  </label>
                  {evidence.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={loading}
                      onClick={() => setEvidence((items) => items.filter((_, i) => i !== index))}
                    >
                      {t('readiness.remove')}
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                disabled={loading || evidence.length >= 30}
                onClick={() => setEvidence((items) => [...items, { skill: '', description: '' }])}
              >
                {t('readiness.add')}
              </Button>
            </fieldset>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={loading}>
              {loading ? t('common.loading') : t('readiness.review')}
            </Button>
          </form>
        </Card>
        {result && (
          <section aria-labelledby="readiness-result" className="space-y-4" aria-live="polite">
            <h2 id="readiness-result" className="font-mono text-2xl font-bold">
              {t('readiness.result')} · {result.role}
            </h2>
            <p>
              {t('readiness.coverage', {
                matched: result.matched_count,
                total: result.requirement_count,
              })}
            </p>
            <h3 className="font-semibold">{t('readiness.matched')}</h3>
            {result.matched.length ? (
              <ul className="list-disc space-y-2 pl-6">
                {result.matched.map((match) => (
                  <li key={match.requirement}>
                    <strong>{match.requirement}</strong> — {match.evidence.join('; ')}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t('readiness.none')}</p>
            )}
            <h3 className="font-semibold">{t('readiness.missing')}</h3>
            {result.missing.length ? (
              <ol className="list-decimal space-y-1 pl-6">
                {result.missing.slice(0, 3).map((skill) => {
                  const topics = suggestRoadmapTopics(skill, catalog);
                  return (
                    <li key={skill}>
                      <p>{t('readiness.nextAction', { skill })}</p>
                      {topics.length ? (
                        <ul className="ml-4 list-disc">
                          {topics.map((topic) => (
                            <li key={topic.href}>
                              <Link
                                href={topic.href}
                                className="text-sm underline underline-offset-4"
                              >
                                {t('readiness.studyTopic', { topic: topic.title })}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <Link href="/roadmaps" className="text-sm underline underline-offset-4">
                          {t('trackerGuidance.unknownTopic')}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p>{t('readiness.complete')}</p>
            )}
            {result.missing.length > 3 && <p>{result.missing.slice(3).join(', ')}</p>}
            <div className="flex flex-wrap gap-3">
              <Link
                href="/weekly-plan"
                className={buttonClass({ variant: 'outline' })}
                onClick={(event) => {
                  const plan = createWeeklyPlan(result.missing, new Date(), readWeeklyPlan());
                  if (!writeWeeklyPlan(plan)) {
                    event.preventDefault();
                    setPlanError(true);
                  }
                }}
              >
                {t('weeklyPlan.create')}
              </Link>
              <Link href="/roadmaps" className={buttonClass({ variant: 'outline' })}>
                {t('roadmaps.title')}
              </Link>
              <Link href="/opportunities" className={buttonClass({ variant: 'outline' })}>
                {t('opportunities.title')}
              </Link>
            </div>
            <p className="text-xs text-ink-soft">{t('weeklyPlan.storageNote')}</p>
            {planError && <p role="alert">{t('weeklyPlan.storageError')}</p>}
            <p className="text-xs text-ink-soft">{result.rubric_version}</p>
            <PersonalRoadmap
              role={result.role}
              gaps={result.missing}
              matched={result.matched.map((item) => item.requirement)}
            />
            <MarketSnapshot
              key={result.role}
              role={result.role}
              skills={[...result.missing, ...result.matched.map((item) => item.requirement)]}
            />
          </section>
        )}
      </div>
    </PageFrame>
  );
}
