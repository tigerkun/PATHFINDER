'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  lookupPublicProjects,
  ProjectLookupError,
  type PublicProject,
} from '@/lib/api/project-evidence';
import { useTranslations } from '@/lib/i18n';

export function PublicProjectEvidence({
  onAdd,
  disabled,
}: {
  onAdd: (entry: { skill: string; description: string }) => void;
  disabled: boolean;
}) {
  const { t } = useTranslations();
  const [username, setUsername] = useState('');
  const [projects, setProjects] = useState<PublicProject[] | null>(null);
  const [selected, setSelected] = useState<PublicProject | null>(null);
  const [skill, setSkill] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const handle = username.trim().replace(/^@/, '');
    setError(null);
    setProjects(null);
    setSelected(null);
    setAdded(false);
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(handle)) {
      setError('invalid');
      return;
    }
    setLoading(true);
    try {
      setProjects((await lookupPublicProjects(handle)).projects);
    } catch (cause) {
      setError(cause instanceof ProjectLookupError ? cause.kind : 'unavailable');
    } finally {
      setLoading(false);
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !skill.trim() || !description.trim()) return;
    onAdd({ skill: skill.trim(), description: `${description.trim()} (${selected.url})` });
    setSelected(null);
    setSkill('');
    setDescription('');
    setAdded(true);
  }

  return (
    <Card className="space-y-4 border border-ink bg-paper">
      <section aria-labelledby="public-project-heading" className="space-y-4">
        <h2 id="public-project-heading" className="font-mono text-lg font-bold">
          {t('projectEvidence.title')}
        </h2>
        <p className="text-sm text-ink-soft">{t('projectEvidence.note')}</p>
        <form onSubmit={lookup} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-2 text-sm font-semibold">
            {t('projectEvidence.username')}
            <Input
              value={username}
              maxLength={40}
              disabled={disabled || loading}
              onChange={(event) => {
                setUsername(event.target.value);
                setProjects(null);
                setSelected(null);
                setAdded(false);
                setError(null);
              }}
            />
          </label>
          <Button type="submit" disabled={disabled || loading}>
            {loading ? t('common.loading') : t('projectEvidence.lookup')}
          </Button>
        </form>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t(`projectEvidence.${error}`)}
          </p>
        )}
        {added && (
          <p role="status" className="text-sm">
            {t('projectEvidence.added')}
          </p>
        )}
        {projects?.length === 0 && <p role="status">{t('projectEvidence.empty')}</p>}
        {projects && projects.length > 0 && (
          <ul className="space-y-3">
            {projects.map((project) => (
              <li key={project.url} className="space-y-2 border border-ink p-3">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline"
                >
                  {project.name}
                </a>
                {project.language && <p className="text-xs text-ink-soft">{project.language}</p>}
                {project.description && <p className="text-sm">{project.description}</p>}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled}
                  onClick={() => {
                    setSelected(project);
                    setSkill('');
                    setDescription('');
                    setAdded(false);
                  }}
                >
                  {t('projectEvidence.select')}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {selected && (
          <form onSubmit={add} className="grid gap-3 border border-ink p-3">
            <p className="font-semibold">{selected.name}</p>
            <label className="grid gap-1 text-sm">
              {t('readiness.skill')}
              <Input
                required
                maxLength={120}
                value={skill}
                disabled={disabled}
                onChange={(event) => setSkill(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm">
              {t('projectEvidence.description')}
              <Input
                required
                maxLength={300}
                value={description}
                disabled={disabled}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <Button type="submit" disabled={disabled || !skill.trim() || !description.trim()}>
              {t('projectEvidence.confirm')}
            </Button>
          </form>
        )}
      </section>
    </Card>
  );
}
