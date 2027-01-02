import { ExerciseKind } from '../content/content.model';

/** Where the progress of an exercise is kept. Projects came first, with only the module. */
export const exerciseKey = (moduleId: string, kind: ExerciseKind) => (kind === 'proyecto' ? moduleId : `${moduleId}/${kind}`);
