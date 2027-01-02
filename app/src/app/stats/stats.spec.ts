import { indexFixture } from '../content/content.fixtures';
import { statsOf } from './stats';

const modules = indexFixture.phases.flatMap((phase) => phase.modules);
const card = (questionId: string, box: number, due: string) => ({ questionId, box, due });

describe('statsOf', () => {
  const stats = statsOf(
    modules,
    [card('java-hoy-1', 1, '2027-01-02'), card('java-hoy-2', 1, '2027-01-03'), card('tipos-1', 1, '2027-01-08'), card('tipos-2', 5, '2027-02-01')],
    '2027-01-02',
  );

  it('sends back to the lessons with more than one weak question', () => {
    expect(stats.weakLessons.map(({ lesson, weak }) => [lesson.id, weak])).toEqual([['java-hoy', 2]]);
  });

  it('counts what is solid in each module that has been started', () => {
    expect(stats.modules.map(({ module, solid, answered }) => [module.id, solid, answered])).toEqual([['curso-0-java', 1, 4]]);
  });

  it('tells how many reviews are coming', () => {
    expect([stats.dueTomorrow, stats.dueThisWeek]).toEqual([2, 3]);
  });
});
