import { describe, expect, it } from 'vitest';
import { createWeeklyPlan, weeklyPlanActions, parseWeeklyPlan } from '@/lib/weekly-guidance/plan';
import { catalog } from '@/lib/roadmaps/catalog';

describe('weekly guidance', () => {
  it('reports related roadmap progress without completing the weekly action', () => {
    const plan = createWeeklyPlan(['SQL'], new Date(2026, 11, 23));
    const actions = weeklyPlanActions(plan, catalog, {
      'backend-developer': { completedNodeIds: ['sql-basics'], projectComplete: false },
    });
    expect(actions[0].relatedTopicComplete).toBe(true);
    expect(actions[0].completed).toBe(false);
  });

  it('builds bounded actions from reviewed gaps with catalog links', () => {
    const plan = createWeeklyPlan(
      ['SQL', 'sql', 'Python', 'Unknown', 'HTML'],
      new Date(2026, 11, 23)
    );
    expect(plan.weekStart).toBe('2026-12-21');
    expect(plan.skills).toEqual(['SQL', 'Python', 'Unknown']);
    const actions = weeklyPlanActions(plan, catalog);
    expect(actions.map((a) => a.kind)).toEqual(['learn', 'learn', 'learn', 'explore', 'prepare']);
    expect(actions[0].href).toContain('/roadmaps?track=');
    expect(actions[2].href).toBe('/roadmaps');
  });

  it('retains completion only for the same plan and week', () => {
    const date = new Date(2026, 11, 23);
    const previous = { ...createWeeklyPlan(['SQL'], date), completed: ['learn:0'] };
    expect(createWeeklyPlan(['SQL'], date, previous).completed).toEqual(['learn:0']);
    expect(createWeeklyPlan(['Python'], date, previous).completed).toEqual([]);
    expect(createWeeklyPlan(['SQL'], new Date(2026, 11, 28), previous).completed).toEqual([]);
  });

  it('rejects malformed stored plans and removes unknown completion ids', () => {
    expect(parseWeeklyPlan('{bad')).toBeNull();
    expect(parseWeeklyPlan(JSON.stringify({ version: 2 }))).toBeNull();
    const plan = createWeeklyPlan(['SQL'], new Date(2026, 11, 23));
    expect(
      parseWeeklyPlan(JSON.stringify({ ...plan, completed: ['learn:0', 'bad'] }))?.completed
    ).toEqual(['learn:0']);
  });
});
