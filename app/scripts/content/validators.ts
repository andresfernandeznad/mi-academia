import { marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import type { Lesson, Objective, OutsideTask, ProjectRef, Question, QuestionType, WayKind } from '../../src/app/content/content.model.ts';

export type ParsedLesson = Omit<Lesson, 'moduleId' | 'questions' | 'html'> & {
  markdown: string;
  /** "YYYY-MM-DD" of the last time it was checked against its sources. */
  reviewed?: string;
};

const REQUIRED_SECTIONS = ['## Por qué importa', '## Idea central', '## Error típico', '## Fuentes'];
const QUESTION_TYPES: QuestionType[] = ['quiz', 'find-the-bug', 'design-decision', 'open-answer', 'review-change'];
const MIN_QUESTIONS = 3;
const BRIEF_SECTIONS = [
  '## Para qué sirve',
  '## Qué vas a aprender',
  '## Qué necesitas',
  '## Cómo empezar',
  '## Objetivos',
  '## Para tu portfolio',
];
const TESTED_OBJECTIVES = '### Los comprueban los tests';
const OWN_OBJECTIVES = '### Los compruebas tú';
const WAYS: Record<string, WayKind> = {
  'A mano, con la documentación oficial': 'docs',
  'A mano, con la guía de la academia': 'guide',
  'Con un agente': 'agent',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

const isOutsideTask = (value: unknown): value is OutsideTask =>
  isRecord(value) &&
  [value['open'], value['how'], value['learn']].every(isNonEmptyString) &&
  [value['project'], value['workshop']].every((flag) => flag === undefined || flag === true);

/** Parses `lessons/<slug>.md`: YAML frontmatter plus a Markdown body with the mandatory sections. */
export function parseLesson(slug: string, source: string): { lesson?: ParsedLesson; errors: string[] } {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n'));
  if (!match) {
    return { errors: ['missing YAML frontmatter delimited by ---'] };
  }

  let meta: unknown;
  try {
    meta = parseYaml(match[1]);
  } catch (error) {
    return { errors: [`invalid frontmatter YAML: ${(error as Error).message}`] };
  }
  if (!isRecord(meta)) {
    return { errors: ['frontmatter must be a YAML object'] };
  }

  const errors: string[] = [];
  const { id, title, minutes, sources, outside, reviewed } = meta;
  const markdown = match[2].trim();

  if (!isNonEmptyString(id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    errors.push('id must be a kebab-case string');
  } else if (!new RegExp(`^\\d{2}-${id}$`).test(slug)) {
    errors.push(`file name must be NN-${id}.md (got ${slug}.md)`);
  }
  if (!isNonEmptyString(title)) {
    errors.push('title is required');
  }
  if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes < 5 || minutes > 10) {
    errors.push('minutes must be an integer between 5 and 10');
  }
  if (!Array.isArray(sources) || sources.length < 1 || sources.length > 3) {
    errors.push('sources must list between 1 and 3 URLs');
  } else {
    for (const source of sources) {
      if (typeof source !== 'string' || !source.startsWith('https://')) {
        errors.push(`source must be an https URL: ${String(source)}`);
      }
    }
  }
  if (outside !== undefined && !isOutsideTask(outside)) {
    errors.push('outside needs open, how and learn texts, and optionally project: true or workshop: true');
  }
  if (reviewed !== undefined && (typeof reviewed !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(reviewed) || Number.isNaN(Date.parse(reviewed)))) {
    errors.push('reviewed must be a date like 2027-01-31');
  }
  for (const section of REQUIRED_SECTIONS) {
    if (!new RegExp(`^${section}\\s*$`, 'm').test(markdown)) {
      errors.push(`missing section "${section}"`);
    }
  }

  if (errors.length > 0) {
    return { errors };
  }
  return {
    lesson: {
      id: id as string,
      title: title as string,
      minutes: minutes as number,
      sources: sources as string[],
      ...(outside !== undefined && { outside: outside as OutsideTask }),
      ...(reviewed !== undefined && { reviewed: reviewed as string }),
      markdown,
    },
    errors,
  };
}

/** `project` of `module.json`. */
export interface ProjectEntry {
  /** Path of the README used as brief, from the root of this repository. */
  brief: string;
  time: string;
  tests?: ProjectRef;
  /** Lesson file, without extension, after which it can be started. Without it, after the last one. */
  after?: string;
}

/** Validates the optional `project`, `workshop` and `challenge` of `module.json`. */
export function validateProject(data: unknown, field = 'project'): { project?: ProjectEntry; errors: string[] } {
  if (!isRecord(data)) {
    return { errors: [`${field} must be an object with brief, time and optionally tests`] };
  }
  const errors: string[] = [];
  const { brief, time, tests } = data;
  if (typeof brief !== 'string' || !/^[\w.-]+(\/[\w.-]+)*\.md$/.test(brief) || brief.split('/').includes('..')) {
    errors.push(`${field}.brief must be the path of a .md file from the root of this repository`);
  }
  if (!isNonEmptyString(time)) {
    errors.push(`${field}.time is required`);
  }
  if (tests !== undefined) {
    const { repo, workflow, branch, grader } = isRecord(tests) ? tests : {};
    if (grader !== undefined) {
      if (typeof grader !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(grader)) {
        errors.push(`${field}.tests.grader must look like "owner/name"`);
      }
      if (typeof repo !== 'string' || !/^[\w.-]+$/.test(repo)) {
        errors.push(`${field}.tests.repo must be only a name when there is a grader: each learner has their own copy`);
      }
    } else if (typeof repo !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
      errors.push(`${field}.tests.repo must look like "owner/name"`);
    }
    if (typeof workflow !== 'string' || !/^[\w.-]+\.ya?ml$/.test(workflow)) {
      errors.push(`${field}.tests.workflow must be a file name ending in .yml or .yaml`);
    }
    if (typeof branch !== 'string' || !/^[\w./-]+$/.test(branch)) {
      errors.push(`${field}.tests.branch must be a branch name`);
    }
  }
  return errors.length > 0 ? { errors } : { project: data as unknown as ProjectEntry, errors };
}

export interface ParsedBrief {
  title: string;
  /** Markdown before and after the objectives, which the app renders itself. */
  before: string;
  after: string;
  objectives: (Omit<Objective, 'html' | 'ways'> & { markdown: string; ways: { kind: WayKind; markdown: string }[] })[];
}

export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Parses the README of a practice project, which is also its page in the app. Its sections make
 * every project say what it is for, what it teaches, what to do outside the app and how to show it.
 * No relative links, because they only work on GitHub.
 */
export function parseBrief(source: string): { brief?: ParsedBrief; errors: string[] } {
  const match = /^# (.+)\n([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n').trim() + '\n');
  if (!match) {
    return { errors: ['the brief must start with a "# Title" heading'] };
  }
  const markdown = match[2].trim();
  const errors: string[] = [];

  marked.walkTokens(marked.lexer(markdown), (token) => {
    if ((token.type === 'link' || token.type === 'image') && !token.href.startsWith('https://')) {
      errors.push(`${token.type} must be an https URL: ${token.href}`);
    }
  });
  const missing = BRIEF_SECTIONS.filter((section) => !new RegExp(`^${section}\\s*$`, 'm').test(markdown));
  errors.push(...missing.map((section) => `missing section "${section}"`));
  if (missing.includes('## Objetivos')) return { errors };

  const start = markdown.search(/^## Objetivos\s*$/m);
  const length = markdown.slice(start + 3).search(/^## /m);
  const end = length < 0 ? markdown.length : start + 3 + length;

  const objectives: ParsedBrief['objectives'] = [];
  let tested: boolean | undefined;
  for (const line of markdown.slice(start, end).split('\n').slice(1)) {
    const text = line.trim();
    if (text === '') continue;
    const item = /^- \[ \] \*\*(.+?)\.?\*\* (.+)$/.exec(text);
    const way = /^ {2}- \*\*(.+?):\*\* (.+)$/.exec(line.trimEnd());
    if (text === TESTED_OBJECTIVES) tested = true;
    else if (text === OWN_OBJECTIVES) tested = false;
    else if (item && tested !== undefined) {
      objectives.push({ id: slugify(item[1]), title: item[1], tested, markdown: item[2], ways: [] });
    } else if (way && Object.hasOwn(WAYS, way[1]) && objectives.length > 0) {
      objectives.at(-1)!.ways.push({ kind: WAYS[way[1]], markdown: way[2] });
    } else {
      errors.push(`"## Objetivos" only takes "- [ ] **Title.** text" lines under its two headings, each with its "  - **${Object.keys(WAYS).join(' | ')}:** text" lines: ${text}`);
    }
  }
  for (const { title, ways } of objectives) {
    if (ways.length === 0) {
      const [docs, guide, agent] = Object.keys(WAYS);
      errors.push(`objective "${title}" must say how it is done: "${docs}", "${guide}" or "${agent}"`);
    }
    if (ways.some((way) => way.kind === 'docs' && !way.markdown.includes('](https://'))) {
      errors.push(`objective "${title}" must link the official documentation it needs`);
    }
  }
  if (objectives.length === 0) errors.push('the brief needs at least one objective');
  if (new Set(objectives.map((o) => o.id)).size < objectives.length) errors.push('objective titles must be unique');

  return errors.length > 0
    ? { errors }
    : {
        brief: {
          title: match[1].trim(),
          before: markdown.slice(0, start).trim(),
          after: markdown.slice(end).trim(),
          objectives,
        },
        errors,
      };
}

/** Validates the parsed content of `questions/<slug>.json`. */
export function validateQuestions(data: unknown): { questions: Question[]; errors: string[] } {
  if (!Array.isArray(data)) {
    return { questions: [], errors: ['questions file must contain a JSON array'] };
  }

  const errors: string[] = [];
  if (data.length < MIN_QUESTIONS) {
    errors.push(`a lesson needs at least ${MIN_QUESTIONS} questions (got ${data.length})`);
  }

  data.forEach((item, position) => {
    const label = isRecord(item) && isNonEmptyString(item['id']) ? item['id'] : `#${position + 1}`;
    const fail = (message: string) => errors.push(`question ${label}: ${message}`);

    if (!isRecord(item)) {
      fail('must be an object');
      return;
    }
    const { id, type, prompt, code, options, answer, explanation } = item;

    if (!isNonEmptyString(id)) fail('id is required');
    if (!isNonEmptyString(prompt)) fail('prompt is required');
    if (!isNonEmptyString(explanation)) fail('explanation is required');
    if (code !== undefined && !isNonEmptyString(code)) fail('code must be a non-empty string');
    if (!QUESTION_TYPES.includes(type as QuestionType)) {
      fail(`type must be one of ${QUESTION_TYPES.join(', ')}`);
      return;
    }

    if (type === 'open-answer') {
      const { criteria } = item;
      if (!isNonEmptyString(answer)) fail('answer must be the model answer');
      if (!Array.isArray(criteria) || criteria.length < 2 || criteria.length > 5 || !criteria.every(isNonEmptyString)) {
        fail('criteria must have between 2 and 5 non-empty strings');
      }
      return;
    }

    if (type === 'review-change') {
      validateChange(code, item['issues'], fail);
      return;
    }

    if (type === 'find-the-bug') {
      const lines = isNonEmptyString(code) ? code.split('\n').length : 0;
      if (lines === 0) fail('find-the-bug needs code');
      if (!Number.isInteger(answer) || (answer as number) < 1 || (answer as number) > lines) {
        fail(`answer must be a line number between 1 and ${lines}`);
      }
      return;
    }

    if (!Array.isArray(options) || options.length < 2 || !options.every(isNonEmptyString)) {
      fail('options must have at least 2 non-empty strings');
      return;
    }
    if (!Number.isInteger(answer) || (answer as number) < 0 || (answer as number) >= options.length) {
      fail(`answer must be an option index between 0 and ${options.length - 1}`);
    }
  });

  return { questions: errors.length === 0 ? (data as Question[]) : [], errors };
}

function validateChange(code: unknown, issues: unknown, fail: (message: string) => void): void {
  const lines = isNonEmptyString(code) ? code.split('\n') : [];
  if (lines.length === 0) fail('review-change needs code');
  const odd = lines.findIndex((line) => !/^[+\- ]/.test(line));
  if (odd >= 0) fail(`line ${odd + 1} of the change must start with "+", "-" or a space`);
  if (!Array.isArray(issues)) {
    fail('issues must be an array, empty when the change is right');
    return;
  }
  const taken = new Set<number>();
  for (const issue of issues) {
    const marked: unknown = isRecord(issue) && issue['lines'];
    if (!isRecord(issue) || !isNonEmptyString(issue['explanation']) || !Array.isArray(marked) || marked.length === 0) {
      fail('each issue needs lines and an explanation');
      continue;
    }
    for (const line of marked) {
      if (!Number.isInteger(line) || line < 1 || line > lines.length) fail(`issue line must be between 1 and ${lines.length}`);
      else if (taken.has(line)) fail(`line ${line} belongs to two issues`);
      taken.add(line);
    }
  }
}
