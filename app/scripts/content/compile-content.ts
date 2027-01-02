import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import type {
  ContentIndex,
  ExerciseKind,
  Lesson,
  ModuleSummary,
  ObjectiveSummary,
  Phase,
  ProjectBrief,
  ProjectRef,
  ProjectSummary,
  ReviewQuestion,
} from '../../src/app/content/content.model.ts';
import { parseBrief, parseLesson, validateProject, validateQuestions } from './validators.ts';

export interface CompiledContent {
  index: ContentIndex;
  lessons: Lesson[];
  questions: ReviewQuestion[];
  briefs: ProjectBrief[];
  errors: string[];
}

/** Pages that live at /m/<module>/<id>, next to the lessons. */
const RESERVED_IDS = ['proyecto', 'diagnostico', 'reto'];

interface RoadmapModule {
  id: string;
  title: string;
  hours: number;
  track?: ModuleSummary['track'];
}

interface RoadmapPhase {
  id: string;
  title: string;
  modules: RoadmapModule[];
}

/**
 * Reads the content/ folder and returns the compiled index and lessons.
 * Every problem is collected (prefixed with its file) instead of stopping at the first one,
 * so a single run shows everything that needs fixing.
 * Project briefs are READMEs outside content/, so their paths start at `repoDir`.
 */
export function compileContent(contentDir: string, repoDir = join(contentDir, '..')): CompiledContent {
  const errors: string[] = [];
  const lessons: Lesson[] = [];
  const briefs: ProjectBrief[] = [];
  const questionOwners = new Map<string, string>();

  const readJson = (file: string): unknown => {
    try {
      return JSON.parse(readFileSync(join(contentDir, file), 'utf8'));
    } catch (error) {
      errors.push(`${file}: ${existsSync(join(contentDir, file)) ? (error as Error).message : 'file not found'}`);
      return undefined;
    }
  };

  const roadmap = readJson('roadmap.json') as { title?: string; phases?: RoadmapPhase[] } | undefined;
  if (!roadmap || typeof roadmap.title !== 'string' || !Array.isArray(roadmap.phases)) {
    if (roadmap) errors.push('roadmap.json: needs a title and a phases array');
    return { index: { title: '', phases: [] }, lessons, questions: [], briefs, errors };
  }

  const compileProject = (moduleId: string, kind: ExerciseKind, data: unknown): ProjectSummary | undefined => {
    const moduleFile = `${moduleId}/module.json`;
    const field = kind === 'reto' ? 'challenge' : 'project';
    const checked = validateProject(data, field);
    errors.push(...checked.errors.map((e) => `${moduleFile}: ${e}`));
    if (!checked.project) return undefined;

    const { brief: briefFile, time, tests } = checked.project;
    if (!existsSync(join(repoDir, briefFile))) {
      errors.push(`${briefFile}: file not found (${field}.brief in ${moduleFile})`);
      return undefined;
    }
    const parsed = parseBrief(readFileSync(join(repoDir, briefFile), 'utf8'));
    errors.push(...parsed.errors.map((e) => `${briefFile}: ${e}`));
    if (!parsed.brief) return undefined;

    const { title, before, after } = parsed.brief;
    const objectives = parsed.brief.objectives.map(({ markdown, ways, ...objective }) => ({
      ...objective,
      html: marked.parseInline(markdown, { async: false }),
      ways: ways.map((way) => ({ kind: way.kind, html: marked.parseInline(way.markdown, { async: false }) })),
    }));
    checkGraded(briefFile, objectives, tests);
    if (kind === 'reto' && tests) errors.push(`${moduleFile}: a challenge has no tests, the learner grades it`);
    briefs.push({
      moduleId,
      kind,
      title,
      html: marked.parse(before, { async: false }),
      objectives,
      htmlAfter: marked.parse(after, { async: false }),
    });
    return {
      title,
      time,
      ...(tests && { tests }),
      objectives: objectives.map(({ html: _, ways: __, ...summary }) => summary),
    };
  };

  /** The app matches workflow steps and objectives by title, so a rename on one side must fail here. */
  const checkGraded = (briefFile: string, objectives: ObjectiveSummary[], tests: ProjectRef | undefined) => {
    const titles = objectives.filter((o) => o.tested).map((o) => o.title);
    if (!tests) {
      if (titles.length > 0) errors.push(`${briefFile}: tested objectives need project.tests in module.json`);
      return;
    }
    // A project in another repository has its workflow there: nothing to compare with.
    const file = `.github/workflows/${tests.workflow}`;
    if (!existsSync(join(repoDir, file))) return;
    const steps = [...readFileSync(join(repoDir, file), 'utf8').matchAll(/^\s*- name: '?Objetivo: (.+?)'?\s*$/gm)].map((m) => m[1]);
    for (const title of titles.filter((t) => !steps.includes(t))) {
      errors.push(`${file}: no step "Objetivo: ${title}" (tested objective of ${briefFile})`);
    }
    for (const step of steps.filter((s) => !titles.includes(s))) {
      errors.push(`${file}: step "Objetivo: ${step}" is not a tested objective of ${briefFile}`);
    }
  };

  const compileModule = (entry: RoadmapModule): ModuleSummary => {
    const summary: ModuleSummary = { id: entry.id, title: entry.title, hours: entry.hours, available: false, lessons: [] };
    if (entry.track !== undefined) {
      if (entry.track === 'product' || entry.track === 'fde') summary.track = entry.track;
      else errors.push(`roadmap.json: track of ${entry.id} must be "product" or "fde"`);
    }
    const moduleFile = `${entry.id}/module.json`;
    if (!existsSync(join(contentDir, moduleFile))) {
      return summary;
    }

    const meta = readJson(moduleFile) as
      | { id?: string; description?: string; lessons?: unknown; project?: unknown; challenge?: unknown }
      | undefined;
    if (!meta) return summary;
    if (meta.id !== entry.id) {
      errors.push(`${moduleFile}: id "${String(meta.id)}" must match its folder "${entry.id}"`);
    }
    const project = meta.project === undefined ? undefined : compileProject(entry.id, 'proyecto', meta.project);
    const challenge = meta.challenge === undefined ? undefined : compileProject(entry.id, 'reto', meta.challenge);

    if (!Array.isArray(meta.lessons) || meta.lessons.length === 0) {
      errors.push(`${moduleFile}: lessons must be a non-empty array of file slugs`);
      return summary;
    }

    for (const slug of meta.lessons as string[]) {
      const lessonFile = `${entry.id}/lessons/${slug}.md`;
      const questionsFile = `${entry.id}/questions/${slug}.json`;

      if (!existsSync(join(contentDir, lessonFile))) {
        errors.push(`${lessonFile}: file not found (listed in ${moduleFile})`);
        continue;
      }
      const parsed = parseLesson(slug, readFileSync(join(contentDir, lessonFile), 'utf8'));
      errors.push(...parsed.errors.map((e) => `${lessonFile}: ${e}`));
      if (parsed.lesson && RESERVED_IDS.includes(parsed.lesson.id)) {
        errors.push(`${lessonFile}: id "${parsed.lesson.id}" is reserved for a page of the module`);
      }
      if (parsed.lesson?.outside?.project && meta.project === undefined) {
        errors.push(`${lessonFile}: outside.project needs a project in ${moduleFile}`);
      }

      const rawQuestions = readJson(questionsFile);
      const checked = rawQuestions === undefined ? undefined : validateQuestions(rawQuestions);
      errors.push(...(checked?.errors ?? []).map((e) => `${questionsFile}: ${e}`));

      for (const question of checked?.questions ?? []) {
        const owner = questionOwners.get(question.id);
        if (owner) {
          errors.push(`${questionsFile}: question id ${question.id} duplicated (already used in ${owner})`);
        }
        questionOwners.set(question.id, questionsFile);
      }

      if (parsed.lesson && checked && checked.errors.length === 0) {
        const { markdown, ...meta } = parsed.lesson;
        const html = marked.parse(markdown, { async: false });
        lessons.push({ ...meta, html, moduleId: entry.id, questions: checked.questions });
        summary.lessons.push({
          id: meta.id,
          title: meta.title,
          minutes: meta.minutes,
          questionIds: checked.questions.map((q) => q.id),
        });
      }
    }

    return {
      ...summary,
      available: true,
      description: meta.description,
      ...(project && { project }),
      ...(challenge && { challenge }),
    };
  };

  const phases: Phase[] = roadmap.phases.map((phase) => ({
    id: phase.id,
    title: phase.title,
    modules: phase.modules.map(compileModule),
  }));

  const questions = lessons.flatMap((lesson) =>
    lesson.questions.map((q) => ({ ...q, moduleId: lesson.moduleId, lessonId: lesson.id, lessonTitle: lesson.title })),
  );

  return { index: { title: roadmap.title, phases }, lessons, questions, briefs, errors };
}
