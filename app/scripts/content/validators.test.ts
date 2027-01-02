import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseBrief, parseLesson, validateProject, validateQuestions } from './validators.ts';

const validLesson = `---
id: java-hoy
title: "Java hoy"
minutes: 8
sources:
  - https://dev.java/learn/
---
## Por qué importa
Texto.
## Idea central
Texto.
## Error típico
Texto.
## Fuentes
- https://dev.java/learn/
`;

describe('parseLesson', () => {
  it('parses frontmatter and keeps the markdown body', () => {
    const { lesson, errors } = parseLesson('01-java-hoy', validLesson);

    assert.deepEqual(errors, []);
    assert.equal(lesson?.id, 'java-hoy');
    assert.equal(lesson?.title, 'Java hoy');
    assert.equal(lesson?.minutes, 8);
    assert.deepEqual(lesson?.sources, ['https://dev.java/learn/']);
    assert.match(lesson?.markdown ?? '', /^## Por qué importa/);
  });

  it('rejects a file without frontmatter', () => {
    const { lesson, errors } = parseLesson('01-java-hoy', '## Por qué importa\n');

    assert.equal(lesson, undefined);
    assert.match(errors[0], /frontmatter/);
  });

  it('requires the slug to be NN-<id>', () => {
    const { errors } = parseLesson('01-otra-cosa', validLesson);

    assert.ok(errors.some((e) => e.includes('NN-java-hoy.md')));
  });

  it('requires minutes between 5 and 10', () => {
    const { errors } = parseLesson('01-java-hoy', validLesson.replace('minutes: 8', 'minutes: 25'));

    assert.ok(errors.some((e) => e.includes('minutes')));
  });

  it('requires 1 to 3 https sources', () => {
    const noSources = validLesson.replace('sources:\n  - https://dev.java/learn/\n', 'sources: []\n');
    const httpSource = validLesson.replace('https://dev.java/learn/\n---', 'http://dev.java/learn/\n---');

    assert.ok(parseLesson('01-java-hoy', noSources).errors.some((e) => e.includes('sources')));
    assert.ok(parseLesson('01-java-hoy', httpSource).errors.some((e) => e.includes('https')));
  });

  it('requires every mandatory section', () => {
    const { errors } = parseLesson('01-java-hoy', validLesson.replace('## Error típico', '## Otra cosa'));

    assert.ok(errors.some((e) => e.includes('## Error típico')));
  });
});

describe('validateQuestions', () => {
  const quiz = {
    id: 'java-hoy-1',
    type: 'quiz',
    prompt: '¿Qué es JShell?',
    options: ['Un REPL', 'Un IDE'],
    answer: 0,
    explanation: 'Es el REPL del JDK.',
  };
  const bug = {
    id: 'java-hoy-2',
    type: 'find-the-bug',
    prompt: '¿Qué línea falla?',
    code: 'int a = 1;\nString b = 2;',
    answer: 2,
    explanation: 'Tipos incompatibles.',
  };
  const decision = {
    id: 'java-hoy-3',
    type: 'design-decision',
    prompt: '¿Maven o Gradle?',
    options: ['Maven', 'Gradle'],
    answer: 0,
    explanation: 'Convención del roadmap.',
  };

  it('accepts the three question types', () => {
    const { questions, errors } = validateQuestions([quiz, bug, decision]);

    assert.deepEqual(errors, []);
    assert.equal(questions.length, 3);
  });

  it('requires at least 3 questions', () => {
    const { errors } = validateQuestions([quiz, bug]);

    assert.ok(errors.some((e) => e.includes('3')));
  });

  it('rejects an answer index outside the options', () => {
    const { errors } = validateQuestions([{ ...quiz, answer: 2 }, bug, decision]);

    assert.ok(errors.some((e) => e.includes('java-hoy-1')));
  });

  it('rejects a find-the-bug answer outside the code lines', () => {
    const { errors } = validateQuestions([quiz, { ...bug, answer: 3 }, decision]);

    assert.ok(errors.some((e) => e.includes('java-hoy-2')));
  });

  it('rejects unknown types and missing explanations', () => {
    const { errors } = validateQuestions([{ ...quiz, type: 'essay' }, bug, { ...decision, explanation: '' }]);

    assert.ok(errors.some((e) => e.includes('type')));
    assert.ok(errors.some((e) => e.includes('explanation')));
  });

  it('rejects a payload that is not an array', () => {
    const { errors } = validateQuestions({ questions: [] });

    assert.match(errors[0], /array/);
  });
});

describe('outside of a lesson', () => {
  const withOutside = (yaml: string) => validLesson.replace('---\n## Por', `${yaml}\n---\n## Por`);

  it('keeps what to open, how and what it teaches', () => {
    const { lesson, errors } = parseLesson(
      '01-java-hoy',
      withOutside('outside:\n  open: Una terminal\n  how: Ejecuta java\n  learn: Qué JDK usas\n  project: true'),
    );

    assert.deepEqual(errors, []);
    assert.deepEqual(lesson?.outside, { open: 'Una terminal', how: 'Ejecuta java', learn: 'Qué JDK usas', project: true });
  });

  it('rejects an incomplete one', () => {
    assert.deepEqual(parseLesson('01-java-hoy', withOutside('outside:\n  open: Una terminal')).errors, [
      'outside needs open, how and learn texts, and optionally project: true or workshop: true',
    ]);
  });
});

describe('validateProject', () => {
  const tests = { repo: 'octocat/hello-world', workflow: 'curso-0.yml', branch: 'curso-0' };
  const valid = { brief: 'proyectos/curso-0/README.md', time: '3–6 h', tests };

  it('accepts a brief with or without automatic tests', () => {
    assert.deepEqual(validateProject(valid), { project: valid, errors: [] });
    const { tests: _, ...ungraded } = valid;
    assert.deepEqual(validateProject(ungraded), { project: ungraded, errors: [] });
  });

  it('rejects a brief that is not a Markdown path inside this repository', () => {
    for (const brief of [undefined, 'proyectos/curso-0', '/etc/README.md', '../otro/README.md', 'proyectos/../../README.md']) {
      assert.deepEqual(validateProject({ ...valid, brief }).errors, [
        'project.brief must be the path of a .md file from the root of this repository',
      ]);
    }
  });

  it('rejects a project without estimated time', () => {
    assert.deepEqual(validateProject({ ...valid, time: '' }).errors, ['project.time is required']);
  });

  it('rejects tests without a repository, a workflow file and a branch', () => {
    for (const repo of [undefined, 'hello', 'https://github.com/octocat/hello', 'a/b/c']) {
      assert.deepEqual(validateProject({ ...valid, tests: { ...tests, repo } }).errors, [
        'project.tests.repo must look like "owner/name"',
      ]);
    }
    for (const workflow of [undefined, 'curso-0', '.github/workflows/curso-0.yml']) {
      assert.deepEqual(validateProject({ ...valid, tests: { ...tests, workflow } }).errors, [
        'project.tests.workflow must be a file name ending in .yml or .yaml',
      ]);
    }
    assert.deepEqual(validateProject({ ...valid, tests: { ...tests, branch: 'a b' } }).errors, [
      'project.tests.branch must be a branch name',
    ]);
  });

  it('accepts a project that each learner keeps in their own repository, if someone else grades it', () => {
    const own = { ...valid, tests: { ...tests, repo: 'hello-world', grader: 'octocat/base' } };
    assert.deepEqual(validateProject(own), { project: own, errors: [] });
    assert.deepEqual(validateProject({ ...own, tests: { ...own.tests, repo: 'octocat/hello-world' } }).errors, [
      'project.tests.repo must be only a name when there is a grader: each learner has their own copy',
    ]);
    assert.deepEqual(validateProject({ ...own, tests: { ...own.tests, grader: 'base' } }).errors, [
      'project.tests.grader must look like "owner/name"',
    ]);
  });

  it('rejects a value that is not an object', () => {
    assert.deepEqual(validateProject('x').errors, ['project must be an object with brief, time and optionally tests']);
  });
});

describe('parseBrief', () => {
  const valid = `# Importador de tickets

Una CLI.

## Para qué sirve
## Qué vas a aprender
## Qué necesitas
## Cómo empezar

1. Clona el repositorio.

## Objetivos

### Los comprueban los tests

- [ ] **Leer estados.** Con \`parse\`.
  - **A mano, con la documentación oficial:** [Enum](https://dev.java/learn/).

### Los compruebas tú

- [ ] **¿Publícalo?** En tu portfolio.
  - **A mano, con la guía de la academia:** decide qué contar.
  - **Con un agente:** que lo revise.

## Reglas

Texto.

## Para tu portfolio
`;

  it('splits the brief around its objectives', () => {
    const { brief, errors } = parseBrief(valid.replace(/\n/g, '\r\n'));

    assert.deepEqual(errors, []);
    assert.equal(brief?.title, 'Importador de tickets');
    assert.match(brief?.before ?? '', /^Una CLI\.[\s\S]+1\. Clona el repositorio\.$/);
    assert.match(brief?.after ?? '', /^## Reglas\n\nTexto\.\n\n## Para tu portfolio$/);
    assert.deepEqual(brief?.objectives, [
      {
        id: 'leer-estados',
        title: 'Leer estados',
        tested: true,
        markdown: 'Con `parse`.',
        ways: [{ kind: 'docs', markdown: '[Enum](https://dev.java/learn/).' }],
      },
      {
        id: 'publicalo',
        title: '¿Publícalo?',
        tested: false,
        markdown: 'En tu portfolio.',
        ways: [
          { kind: 'guide', markdown: 'decide qué contar.' },
          { kind: 'agent', markdown: 'que lo revise.' },
        ],
      },
    ]);
  });

  it('rejects a brief that does not start with a title', () => {
    assert.deepEqual(parseBrief(valid.replace('# Importador de tickets', '')).errors, [
      'the brief must start with a "# Title" heading',
    ]);
  });

  it('requires a real purpose, what it teaches, how to do it, objectives and a portfolio section', () => {
    for (const section of ['Para qué sirve', 'Qué vas a aprender', 'Qué necesitas', 'Cómo empezar', 'Objetivos', 'Para tu portfolio']) {
      assert.ok(parseBrief(valid.replace(`## ${section}`, '## Otra')).errors.includes(`missing section "## ${section}"`));
    }
  });

  it('rejects objectives that it cannot read, empty or repeated', () => {
    assert.match(parseBrief(valid.replace('- [ ] **Leer estados.**', '- Leer estados.')).errors[0], /only takes .* Leer estados/);
    assert.deepEqual(parseBrief(valid.replace(/^ *- .*$/gm, '')).errors, ['the brief needs at least one objective']);
    assert.deepEqual(parseBrief(valid.replace('¿Publícalo?', 'Leer estados')).errors, ['objective titles must be unique']);
  });

  it('requires each objective to say what is done by hand, with what support, or with an agent', () => {
    const docs = '  - **A mano, con la documentación oficial:** [Enum](https://dev.java/learn/).\n';
    assert.deepEqual(parseBrief(valid.replace(docs, '')).errors, [
      'objective "Leer estados" must say how it is done: "A mano, con la documentación oficial", "A mano, con la guía de la academia" or "Con un agente"',
    ]);
    assert.deepEqual(parseBrief(valid.replace(docs, '  - **A mano, con la documentación oficial:** búscala.\n')).errors, [
      'objective "Leer estados" must link the official documentation it needs',
    ]);
    assert.match(parseBrief(valid.replace('**Con un agente:**', '**Con IA:**')).errors[0], /only takes .*Con IA/);
  });

  it('rejects relative links, which would be broken inside the app', () => {
    assert.deepEqual(parseBrief(`${valid}\nMira [el CSV](tickets.csv) y [Maven](https://maven.apache.org/).`).errors, [
      'link must be an https URL: tickets.csv',
    ]);
  });
});

describe('open answers and changes', () => {
  const base = { prompt: '¿?', explanation: 'Porque sí.' };
  const check = (question: object) =>
    validateQuestions([1, 2, 3].map((n) => ({ id: `q-${n}`, ...base, ...question }))).errors.filter((e) => e.includes('q-1'));
  const open = { type: 'open-answer', answer: 'Modelo', criteria: ['a', 'b'] };
  const change = { type: 'review-change', code: '+a\n b', issues: [{ lines: [1], explanation: 'x' }] };

  it('accepts both, also a change without issues', () => {
    assert.deepEqual(check(open), []);
    assert.deepEqual(check(change), []);
    assert.deepEqual(check({ ...change, issues: [] }), []);
  });

  it('requires a model answer and criteria that can be checked', () => {
    assert.deepEqual(check({ ...open, answer: 0, criteria: ['a'] }), [
      'question q-1: answer must be the model answer',
      'question q-1: criteria must have between 2 and 5 non-empty strings',
    ]);
  });

  it('requires a diff and issues inside it', () => {
    assert.deepEqual(check({ ...change, code: '+a\nb' }), ['question q-1: line 2 of the change must start with "+", "-" or a space']);
    assert.deepEqual(check({ ...change, issues: undefined }), ['question q-1: issues must be an array, empty when the change is right']);
    assert.deepEqual(check({ ...change, issues: [{ lines: [3], explanation: 'x' }, { lines: [] }] }), [
      'question q-1: issue line must be between 1 and 2',
      'question q-1: each issue needs lines and an explanation',
    ]);
  });
});
