import { marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import type { Lesson, ProjectRef, Question, QuestionType } from '../../src/app/content/content.model.ts';

export type ParsedLesson = Omit<Lesson, 'moduleId' | 'questions' | 'html'> & { markdown: string };

const REQUIRED_SECTIONS = ['## Por qué importa', '## Idea central', '## Error típico', '## Fuentes'];
const QUESTION_TYPES: QuestionType[] = ['quiz', 'find-the-bug', 'design-decision'];
const MIN_QUESTIONS = 3;
const BRIEF_START_SECTION = '## Cómo empezar';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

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
  const { id, title, minutes, sources } = meta;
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
  for (const section of REQUIRED_SECTIONS) {
    if (!new RegExp(`^${section}\\s*$`, 'm').test(markdown)) {
      errors.push(`missing section "${section}"`);
    }
  }

  if (errors.length > 0) {
    return { errors };
  }
  return {
    lesson: { id: id as string, title: title as string, minutes: minutes as number, sources: sources as string[], markdown },
    errors,
  };
}

/** `project` of `module.json`: what the app needs plus the path of the README used as brief. */
export type ProjectEntry = ProjectRef & { brief: string };

/** Validates the optional `project` of `module.json`. */
export function validateProject(data: unknown): { project?: ProjectEntry; errors: string[] } {
  if (!isRecord(data)) {
    return { errors: ['project must be an object with repo, workflow and brief'] };
  }
  const errors: string[] = [];
  const { repo, workflow, brief } = data;
  if (typeof repo !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    errors.push('project.repo must look like "owner/name"');
  }
  if (typeof workflow !== 'string' || !/^[\w.-]+\.ya?ml$/.test(workflow)) {
    errors.push('project.workflow must be a file name ending in .yml or .yaml');
  }
  if (typeof brief !== 'string' || !/^[\w.-]+(\/[\w.-]+)*\.md$/.test(brief) || brief.split('/').includes('..')) {
    errors.push('project.brief must be the path of a .md file from the root of this repository');
  }
  return errors.length > 0
    ? { errors }
    : { project: { repo: repo as string, workflow: workflow as string, brief: brief as string }, errors };
}

/**
 * Parses the README of a practice project, which is also its page in the app: a title, a section
 * that explains how to start, and no relative links, because they only work on GitHub.
 */
export function parseBrief(source: string): { brief?: { title: string; markdown: string }; errors: string[] } {
  const match = /^# (.+)\n([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n').trim() + '\n');
  if (!match) {
    return { errors: ['the brief must start with a "# Title" heading'] };
  }
  const markdown = match[2].trim();

  const errors: string[] = [];
  if (!new RegExp(`^${BRIEF_START_SECTION}\\s*$`, 'm').test(markdown)) {
    errors.push(`missing section "${BRIEF_START_SECTION}"`);
  }
  marked.walkTokens(marked.lexer(markdown), (token) => {
    if ((token.type === 'link' || token.type === 'image') && !token.href.startsWith('https://')) {
      errors.push(`${token.type} must be an https URL: ${token.href}`);
    }
  });
  return errors.length > 0 ? { errors } : { brief: { title: match[1].trim(), markdown }, errors };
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
