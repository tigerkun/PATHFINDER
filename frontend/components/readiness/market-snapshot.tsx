'use client';

import { useState } from 'react';
import { searchOpportunities, type OpportunityListing } from '@/lib/api/opportunities';
import { Button } from '@/components/ui/button';

export function MarketSnapshot({ role, skills }: { role: string; skills: string[] }) {
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState<OpportunityListing[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [checkedAt, setCheckedAt] = useState('');
  async function search() {
    setBusy(true);
    setError('');
    setJobs(null);
    try {
      const result = await searchOpportunities({
        query: role,
        location: location.trim() || 'India',
        market_provider: 'auto',
      });
      if (!result.sources.some((source) => source.status === 'success')) {
        throw new Error('Market sources are unavailable.');
      }
      setJobs(result.jobs);
      setCheckedAt(result.checked_at);
    } catch {
      setError('Market data unavailable. Check provider availability and try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-3 border border-ink p-4">
      <h3 className="font-mono text-xl font-bold">Market snapshot</h3>
      <p className="text-sm">
        Compare requested skills against sampled job descriptions for {role}.
      </p>
      <label className="grid gap-1 text-sm">
        Location
        <input
          className="border border-ink p-2"
          value={location}
          placeholder="India"
          onChange={(event) => {
            setLocation(event.target.value);
            setJobs(null);
          }}
        />
      </label>
      <Button type="button" disabled={busy} onClick={search}>
        {busy ? 'Searching…' : 'Fetch market sample'}
      </Button>
      {error && <p role="alert">{error}</p>}
      {jobs && (
        <div aria-live="polite" className="space-y-2">
          <p>
            {jobs.length} listings · checked {checkedAt}
          </p>
          <ul className="list-disc pl-4">
            {skills.map((skill) => {
              const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
              const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
              const count = jobs.filter((job) =>
                pattern.test(job.title + ' ' + job.description_excerpt)
              ).length;
              return (
                <li key={skill}>
                  {skill} · {count}/{jobs.length} listings mention it
                </li>
              );
            })}
          </ul>
          <p className="text-sm">
            Search sample only. Excerpts may omit skills. This is not a hiring probability.
          </p>
          <ul className="list-disc pl-4">
            {jobs.slice(0, 5).map((job) => (
              <li key={job.opportunity_id}>
                <a
                  className="underline"
                  href={job.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {job.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
