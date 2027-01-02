import { ModuleSummary } from '../content/content.model';
import { spentToday, planToday } from './plan';

const lesson = (id: string, minutes = 7) => ({ id, title: id, minutes, questionIds: [`${id}-1`, `${id}-2`] });
const module = (id: string, lessons: string[], project = false): ModuleSummary => ({
  id,
  title: id,
  hours: 1,
  available: true,
  lessons: lessons.map((l) => lesson(l)),
  ...(project && { project: { title: 'P', time: '3 h', objectives: [] } }),
});
const java = module('java', ['a', 'b', 'c'], true);
const http = module('http', ['d', 'e']);
const project = (m: ModuleSummary) => (m.id === 'java' ? [{ kind: 'proyecto' as const, objective: 'Importar' }] : []);
const base = { minutes: 30, spent: 0, due: 0, modules: [java, http], isLessonDone: () => false, pendingExercises: project, challengeDue: () => false };

describe('planToday', () => {
  it('reviews first, then as many lessons as fit', () => {
    const plan = planToday({ ...base, due: 20 });
    expect(plan.map((s) => s.kind)).toEqual(['review', 'lesson', 'lesson']);
    expect(plan[0]).toEqual({ kind: 'review', count: 20, minutes: 10 });
    expect(plan.reduce((sum, s) => sum + s.minutes, 0)).toBeLessThanOrEqual(30);
  });

  it('never plans more reviews than fit', () => {
    expect(planToday({ ...base, minutes: 5, due: 20 })).toEqual([{ kind: 'review', count: 10, minutes: 5 }]);
  });

  it('works on the project once the lessons of its module are done and there is time for it', () => {
    const done = { ...base, isLessonDone: (l: { id: string }) => ['a', 'b', 'c'].includes(l.id) };
    expect(planToday({ ...done, minutes: 60, due: 10 }).map((s) => s.kind)).toEqual(['review', 'project']);
    // Too little time to open the computer: the next module goes on.
    expect(planToday({ ...done, minutes: 15 })[0]).toMatchObject({ kind: 'lesson', lesson: { id: 'd' } });
  });

  it('starts a project as soon as the lessons it needs are done', () => {
    const done = { ...base, minutes: 60, isLessonDone: (l: { id: string }) => l.id === 'a' };
    const after = (lessons: number) => (m: ModuleSummary) => project(m).map((exercise) => ({ ...exercise, after: lessons }));
    expect(planToday({ ...done, pendingExercises: after(1) })).toMatchObject([{ kind: 'project', exercise: 'proyecto' }]);
    expect(planToday({ ...done, pendingExercises: after(2) })[0].kind).toBe('lesson');
  });

  it('goes on with the workshop when the project is finished', () => {
    const workshop = (m: ModuleSummary) => (m.id === 'java' ? [{ kind: 'taller' as const, objective: 'Haz el mapa' }] : []);
    const done = { ...base, minutes: 60, isLessonDone: (l: { id: string }) => ['a', 'b', 'c'].includes(l.id) };
    expect(planToday({ ...done, pendingExercises: workshop })).toMatchObject([{ kind: 'project', exercise: 'taller', objective: 'Haz el mapa' }]);
  });

  it('gives way to a challenge whose day has come, if there is time for it', () => {
    const due = { ...base, challengeDue: (m: ModuleSummary) => m.id === 'java' };
    expect(planToday({ ...due, due: 10, minutes: 60 }).map((s) => s.kind)).toEqual(['review', 'challenge']);
    expect(planToday({ ...due, minutes: 15 })[0].kind).toBe('lesson');
  });

  it('counts what has already been studied today', () => {
    expect(planToday({ ...base, spent: 30 })).toEqual([]);
    expect(planToday({ ...base, spent: 20 }).map((s) => s.kind)).toEqual(['lesson']);
  });

  it('ends when everything is done', () => {
    expect(planToday({ ...base, isLessonDone: () => true, pendingExercises: () => [] })).toEqual([]);
  });
});

describe('spentToday', () => {
  it('tells lessons from loose reviews', () => {
    expect(spentToday([java], new Set(['a-1', 'a-2', 'b-1']))).toBe(10.5);
    expect(spentToday([java], new Set())).toBe(0);
  });
});
