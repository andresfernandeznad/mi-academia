import { ModuleSummary } from '../content/content.model';
import { CardState, addDays } from '../review/leitner';

/** From this box on, the question has been remembered for a week or more. */
const SOLID_BOX = 4;

export interface WeakLesson {
  module: ModuleSummary;
  lesson: ModuleSummary['lessons'][number];
  /** Questions in the first box: failed or doubted the last time. */
  weak: number;
  total: number;
}

export interface Stats {
  /** Where to go back to, the worst first. */
  weakLessons: WeakLesson[];
  modules: { module: ModuleSummary; solid: number; answered: number }[];
  /** Questions that will be due by tomorrow and within a week, today's included. */
  dueTomorrow: number;
  dueThisWeek: number;
}

const MAX_LESSONS = 5;

/** Only data that tells what to do next. A card keeps its box, not its history, so there is no evolution to show. */
export function statsOf(modules: readonly ModuleSummary[], cards: readonly CardState[], today: string): Stats {
  const byQuestion = new Map(cards.map((card) => [card.questionId, card]));
  const cardsOf = (ids: readonly string[]) => ids.flatMap((id) => byQuestion.get(id) ?? []);

  const weakLessons = modules
    .flatMap((module) =>
      module.lessons.map((lesson) => {
        const answered = cardsOf(lesson.questionIds);
        return { module, lesson, weak: answered.filter((card) => card.box === 1).length, total: answered.length };
      }),
    )
    // One doubt alone is what the review is for: it does not need the lesson again.
    .filter(({ weak }) => weak > 1)
    .sort((a, b) => b.weak / b.total - a.weak / a.total || b.weak - a.weak)
    .slice(0, MAX_LESSONS);

  const dueBy = (day: string) => cards.filter((card) => card.due <= day).length;
  return {
    weakLessons,
    modules: modules
      .map((module) => {
        const answered = cardsOf(module.lessons.flatMap((lesson) => lesson.questionIds));
        return { module, answered: answered.length, solid: answered.filter((card) => card.box >= SOLID_BOX).length };
      })
      .filter(({ answered }) => answered > 0),
    dueTomorrow: dueBy(addDays(today, 1)),
    dueThisWeek: dueBy(addDays(today, 7)),
  };
}
