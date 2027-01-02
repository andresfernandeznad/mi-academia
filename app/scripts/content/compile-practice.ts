import type {
  Exhibit,
  Interview,
  InterviewRound,
  ModuleSummary,
  Question,
  Simulation,
  SimulationKind,
  SimulationStep,
} from '../../src/app/content/content.model.ts';
import { toHtml } from './markdown.ts';
import { validateQuestions } from './validators.ts';

const KINDS: SimulationKind[] = ['incident', 'client', 'change'];
const PATHS: Interview['path'][] = ['full-stack', 'product', 'fde'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';
const isExhibit = (value: unknown): value is Exhibit => isRecord(value) && isText(value['title']) && isText(value['text']);
const list = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value.filter(isRecord) : []);

/**
 * `content/simulacros/<slug>.json`: a case of real work, solved without help. Its questions are the
 * ones of the lessons, so they are validated and answered in the same way, but they never reach the review.
 */
export function compileSimulation(
  slug: string,
  data: unknown,
  modules: ModuleSummary[],
  /** Question ids that are already in use. The ones of this simulation are added. */
  taken = new Set<string>(),
): { simulation?: Simulation; errors: string[] } {
  if (!isRecord(data)) return { errors: ['must be an object'] };
  const errors: string[] = [];
  const { id, kind, title, minutes, situation, debrief } = data;
  if (id !== slug) errors.push(`id must be the name of the file: "${slug}"`);
  if (!KINDS.includes(kind as SimulationKind)) errors.push(`kind must be one of ${KINDS.join(', ')}`);
  if (!Number.isInteger(minutes)) errors.push('minutes must be an integer');
  for (const [name, value] of Object.entries({ title, situation, debrief })) {
    if (!isText(value)) errors.push(`${name} is required`);
  }

  const before = (Array.isArray(data['modules']) ? data['modules'] : []).flatMap((moduleId: unknown) => {
    const module = modules.find((m) => m.id === moduleId);
    if (!module) errors.push(`unknown module ${String(moduleId)}`);
    return module ? [{ id: module.id, title: module.title }] : [];
  });
  const lessons = list(data['lessons']).flatMap(({ module, lesson }) => {
    const found = modules.find((m) => m.id === module)?.lessons.find((l) => l.id === lesson);
    if (!found) errors.push(`unknown lesson ${String(module)}/${String(lesson)}`);
    return found ? [{ module: module as string, lesson: found.id, title: found.title }] : [];
  });
  if (list(data['lessons']).length === 0) errors.push('lessons: at least one to go back to');

  const rawSteps = list(data['steps']);
  const checked = validateQuestions(rawSteps.map((step) => step['question']));
  errors.push(...checked.errors);
  for (const { id: questionId } of rawSteps.map((step) => step['question']).filter(isRecord)) {
    if (taken.has(questionId as string)) errors.push(`question id ${String(questionId)} duplicated`);
    taken.add(questionId as string);
  }
  for (const [i, step] of rawSteps.entries()) {
    if (step['evidence'] !== undefined && !(Array.isArray(step['evidence']) && step['evidence'].every(isExhibit))) {
      errors.push(`step ${i + 1}: each evidence needs a title and a text`);
    }
    if (step['intro'] !== undefined && !isText(step['intro'])) errors.push(`step ${i + 1}: intro must be a text`);
  }
  if (errors.length > 0) return { errors };

  const steps = rawSteps.map(
    (step): SimulationStep => ({
      ...(step['intro'] !== undefined && { intro: toHtml(step['intro'] as string) }),
      exhibits: (step['evidence'] as Exhibit[] | undefined) ?? [],
      question: step['question'] as Question,
    }),
  );
  return {
    simulation: {
      id: slug,
      kind: kind as SimulationKind,
      title: title as string,
      minutes: minutes as number,
      modules: before,
      situation: toHtml(situation as string),
      steps,
      debrief: toHtml(debrief as string),
      lessons,
    },
    errors,
  };
}

/** `content/entrevistas.json`: one script for each exit. Every criterion says where to learn what is missing. */
export function compileInterviews(data: unknown, modules: ModuleSummary[]): { interviews: Interview[]; errors: string[] } {
  const errors: string[] = [];
  const interviews = list(data).map((entry): Interview => {
    const fail = (message: string) => errors.push(`${String(entry['path'])}: ${message}`);
    if (!PATHS.includes(entry['path'] as Interview['path'])) fail(`path must be one of ${PATHS.join(', ')}`);
    if (!isText(entry['title']) || !isText(entry['summary'])) fail('title and summary are required');
    const rounds = list(entry['rounds']).map((round): InterviewRound => {
      if (!isText(round['title']) || !isText(round['ask']) || !Number.isInteger(round['minutes'])) {
        fail('each round needs title, minutes and ask');
      }
      const criteria = list(round['criteria']).map(({ text, module: moduleId }) => {
        const module = modules.find((m) => m.id === moduleId);
        if (!isText(text)) fail('each criterion needs a text');
        if (!module) fail(`unknown module ${String(moduleId)}`);
        return { text: text as string, module: { id: String(moduleId), title: module?.title ?? '', available: !!module?.available } };
      });
      if (criteria.length === 0) fail('each round needs criteria');
      return { title: round['title'] as string, minutes: round['minutes'] as number, ask: round['ask'] as string, criteria };
    });
    if (rounds.length === 0) fail('needs rounds');
    return { path: entry['path'] as Interview['path'], title: entry['title'] as string, summary: entry['summary'] as string, rounds };
  });
  for (const path of PATHS) {
    if (interviews.filter((interview) => interview.path === path).length !== 1) errors.push(`needs one interview for ${path}`);
  }
  return { interviews, errors };
}
