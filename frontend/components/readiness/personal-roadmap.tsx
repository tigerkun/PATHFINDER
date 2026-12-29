'use client';

import { useState } from 'react';

const exercises: Record<string, string> = {
  python:
    'Build a CLI that imports a CSV, validates rows and exports a report. Test invalid and empty inputs.',
  typescript:
    'Build a typed task API with explicit request and response types. Test invalid inputs.',
  react: 'Build a searchable list with loading, empty and error states. Test keyboard interaction.',
  sql: 'Design a users and orders schema. Write joins and aggregation queries, then inspect their query plans.',
  'system design':
    'Design a URL shortener. Estimate traffic, draw the data flow and explain storage and failure trade-offs.',
  docker:
    'Package a small service in a container. Run it locally and document startup and health checks.',
  'machine learning':
    'Train a baseline on a public dataset. Hold out test data and compare error metrics.',
};

export function PersonalRoadmap({
  role,
  gaps,
  matched,
}: {
  role: string;
  gaps: string[];
  matched: string[];
}) {
  const [done, setDone] = useState<string[]>([]);
  const priorities = gaps.length ? gaps.slice(0, 5) : matched.slice(0, 3);
  return (
    <section className="space-y-4 border border-ink p-4" aria-label="Personal learning roadmap">
      <h3 className="font-mono text-xl font-bold">Your roadmap · {role}</h3>
      <p className="text-sm">
        Evidence covers {matched.length} requested skills. {gaps.length} lack matching evidence.
        This measures evidence coverage, not professional rank or hiring probability.
      </p>
      <ol className="space-y-3">
        {priorities.map((skill, index) => (
          <li
            key={skill}
            className="border border-ink p-4 transition-transform motion-safe:hover:-translate-y-0.5"
          >
            <p className="font-semibold">
              {index + 1}. {skill}
            </p>
            <p className="mt-2 text-sm">
              {exercises[skill.toLowerCase()] ??
                `Build a small ${role} project demonstrating ${skill}. Document the design, run tests and explain one trade-off.`}
            </p>
            <p className="mt-2 text-sm">
              Deliverable · working demo, tests and a README explaining your decisions.
            </p>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={done.includes(skill)}
                onChange={(event) =>
                  setDone((current) =>
                    event.target.checked
                      ? [...current, skill]
                      : current.filter((item) => item !== skill)
                  )
                }
              />
              Completed
            </label>
          </li>
        ))}
      </ol>
      <p className="text-sm">
        Next review · add the resulting project evidence and repeat the assessment. Missing evidence
        does not prove missing ability.
      </p>
    </section>
  );
}
