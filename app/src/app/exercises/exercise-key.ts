import { ExerciseKind, ModuleSummary } from '../content/content.model';

/** Where the progress of an exercise is kept. Projects came first, with only the module. */
export const exerciseKey = (moduleId: string, kind: ExerciseKind) => (kind === 'proyecto' ? moduleId : `${moduleId}/${kind}`);

/** The exercise of that kind, if the module has it. */
export const exerciseOf = (module: ModuleSummary | undefined, kind: ExerciseKind) =>
  module?.[({ proyecto: 'project', taller: 'workshop', reto: 'challenge' } as const)[kind]];
