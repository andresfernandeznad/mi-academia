import { ExerciseKind, LessonSummary, ModuleSummary } from '../content/content.model';

export type Step =
  | { kind: 'review'; count: number; minutes: number }
  | { kind: 'lesson'; module: ModuleSummary; lesson: LessonSummary; minutes: number }
  | { kind: 'challenge'; module: ModuleSummary; minutes: number }
  | { kind: 'project'; module: ModuleSummary; exercise: ExerciseKind; objective: string; minutes: number };

/** The project or the workshop of a module, with what comes next in it. */
export interface PendingExercise {
  kind: ExerciseKind;
  objective: string;
  /** How many lessons of the module it needs. Absent: all of them. */
  after?: number;
}

const REVIEW_MINUTES = 0.5;
/** Answering its questions, on top of the reading time. */
const QUIZ_MINUTES = 3;
/** Less than this is not worth opening the computer. */
const MIN_PROJECT_MINUTES = 30;

const lessonMinutes = (lesson: LessonSummary) => lesson.minutes + QUIZ_MINUTES;

export interface PlanInput {
  /** What the learner has for today, and what they have already used. */
  minutes: number;
  spent: number;
  /** Reviews due within the daily limit. */
  due: number;
  /** Modules of the chosen path, in order. */
  modules: readonly ModuleSummary[];
  isLessonDone: (lesson: LessonSummary) => boolean;
  /** Its exercises with something left to do, in the order in which they are done. */
  pendingExercises: (module: ModuleSummary) => PendingExercise[];
  /** Whether its 30-day challenge is waiting to be done. */
  challengeDue: (module: ModuleSummary) => boolean;
}

/** Reviews first, because they expire. Then a challenge whose day has come, the project that is ready to build, or the next lessons. */
export function planToday(input: PlanInput): Step[] {
  let left = input.minutes - input.spent;
  const steps: Step[] = [];
  const add = (step: Step) => {
    steps.push(step);
    left -= step.minutes;
  };

  const count = Math.min(input.due, Math.floor(left / REVIEW_MINUTES));
  if (count > 0) add({ kind: 'review', count, minutes: count * REVIEW_MINUTES });

  const available = input.modules.filter((module) => module.available);
  const challenge = available.find(input.challengeDue);
  if (challenge && left >= MIN_PROJECT_MINUTES) {
    add({ kind: 'challenge', module: challenge, minutes: left });
    return steps;
  }
  if (left >= MIN_PROJECT_MINUTES) {
    for (const module of available) {
      const ready = input.pendingExercises(module).find(({ after }) => module.lessons.slice(0, after).every(input.isLessonDone));
      if (!ready) continue;
      add({ kind: 'project', module, exercise: ready.kind, objective: ready.objective, minutes: left });
      return steps;
    }
  }

  for (const module of available) {
    for (const lesson of module.lessons) {
      if (input.isLessonDone(lesson)) continue;
      const minutes = lessonMinutes(lesson);
      // In order: skipping a long lesson to fit a later one would break the thread of the module.
      if (minutes > left) return steps;
      add({ kind: 'lesson', module, lesson, minutes });
    }
  }
  return steps;
}

/**
 * Estimated from the questions answered today, so it needs no stopwatch and syncs with the cards.
 * A lesson with all its questions answered today counts as read today.
 */
export function spentToday(modules: readonly ModuleSummary[], answeredToday: ReadonlySet<string>): number {
  let minutes = 0;
  let inLessons = 0;
  for (const lesson of modules.flatMap((module) => module.lessons)) {
    if (!lesson.questionIds.every((id) => answeredToday.has(id))) continue;
    minutes += lessonMinutes(lesson);
    inLessons += lesson.questionIds.length;
  }
  return minutes + (answeredToday.size - inLessons) * REVIEW_MINUTES;
}
