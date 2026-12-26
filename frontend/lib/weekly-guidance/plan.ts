import type { WeeklyPlanKind } from '@/components/weekly-plan/types';
import { suggestRoadmapTopics } from '@/lib/roadmaps/suggestions';
import type { RoadmapCatalog } from '@/lib/roadmaps/types';
import type { RoadmapProgressMap } from '@/lib/roadmaps/progress';

const STORAGE_KEY = 'pathfinder.weekly-guidance.v1';

export interface StoredWeeklyPlan {
  version: 1;
  weekStart: string;
  skills: string[];
  completed: string[];
}

export interface GuidanceAction {
  id: string;
  kind: WeeklyPlanKind;
  skill?: string;
  href: string;
  estimatedMinutes?: number;
  completed: boolean;
  relatedTopicComplete?: boolean;
}

function weekStart(date: Date): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`;
}

export function isCurrentWeeklyPlan(plan: StoredWeeklyPlan, date: Date): boolean {
  return plan.weekStart === weekStart(date);
}

function cleanSkills(skills: string[]): string[] {
  const seen = new Set<string>();
  return skills.flatMap((skill) => {
    const value = skill.trim().slice(0, 120);
    const key = value.toLowerCase().replace(/\s+/g, ' ');
    if (!key || seen.has(key) || seen.size >= 3) return [];
    seen.add(key);
    return [value];
  });
}

export function createWeeklyPlan(
  missing: string[],
  date: Date,
  previous?: StoredWeeklyPlan | null
): StoredWeeklyPlan {
  const skills = cleanSkills(missing);
  const start = weekStart(date);
  const same =
    previous?.weekStart === start && JSON.stringify(previous.skills) === JSON.stringify(skills);
  return { version: 1, weekStart: start, skills, completed: same ? [...previous.completed] : [] };
}

function actionIds(skills: string[]): string[] {
  return [...skills.map((_, index) => `learn:${index}`), 'explore', 'prepare'];
}

export function parseWeeklyPlan(raw: string): StoredWeeklyPlan | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const plan = value as Record<string, unknown>;
    if (
      plan.version !== 1 ||
      typeof plan.weekStart !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(plan.weekStart) ||
      weekStart(new Date(`${plan.weekStart}T12:00:00`)) !== plan.weekStart ||
      !Array.isArray(plan.skills) ||
      !plan.skills.every((skill) => typeof skill === 'string') ||
      !Array.isArray(plan.completed)
    )
      return null;
    const skills = cleanSkills(plan.skills);
    const valid = new Set(actionIds(skills));
    const completed = [
      ...new Set(
        plan.completed.filter((id): id is string => typeof id === 'string' && valid.has(id))
      ),
    ];
    return { version: 1, weekStart: plan.weekStart, skills, completed };
  } catch {
    return null;
  }
}

export function weeklyPlanActions(
  plan: StoredWeeklyPlan,
  catalog: RoadmapCatalog,
  progress?: RoadmapProgressMap
): GuidanceAction[] {
  const actions: GuidanceAction[] = plan.skills.map((skill, index) => {
    const topic = suggestRoadmapTopics(skill, catalog)[0];
    const nodeId = topic?.href.split('#topic-')[1];
    const node = catalog.tracks
      .find((track) => track.id === topic?.trackId)
      ?.nodes.find((item) => item.id === nodeId);
    return {
      id: `learn:${index}`,
      kind: 'learn',
      skill,
      href: topic?.href ?? '/roadmaps',
      estimatedMinutes: node?.estimatedMinutes,
      relatedTopicComplete: Boolean(
        topic && nodeId && progress?.[topic.trackId]?.completedNodeIds.includes(nodeId)
      ),
      completed: false,
    };
  });
  actions.push(
    { id: 'explore', kind: 'explore', href: '/opportunities', completed: false },
    { id: 'prepare', kind: 'prepare', href: '/tailor', completed: false }
  );
  return actions.map((action) => ({ ...action, completed: plan.completed.includes(action.id) }));
}

export function readWeeklyPlan(): StoredWeeklyPlan | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? parseWeeklyPlan(raw) : null;
  } catch {
    return null;
  }
}

export function writeWeeklyPlan(plan: StoredWeeklyPlan): boolean {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}
