import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compileContent } from './compile-content.ts';

const lesson = (id: string) => `---
id: ${id}
title: "Lección ${id}"
minutes: 6
sources:
  - https://dev.java/learn/
---
## Por qué importa
## Idea central
## Error típico
## Fuentes
`;

const questions = (prefix: string) =>
  JSON.stringify(
    [1, 2, 3].map((n) => ({
      id: `${prefix}-${n}`,
      type: 'quiz',
      prompt: '¿?',
      options: ['a', 'b'],
      answer: 0,
      explanation: 'Porque sí.',
    })),
  );

describe('compileContent', () => {
  let dir: string;

  const write = (path: string, data: string) => {
    const full = join(dir, path);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, data);
  };

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'content-'));
    write(
      'roadmap.json',
      JSON.stringify({
        title: 'Roadmap 1',
        phases: [
          {
            id: 'arranque',
            title: 'Arranque',
            modules: [
              { id: 'curso-0-java', title: 'Java esencial', hours: 15 },
              { id: 'http', title: 'HTTP', hours: 15 },
            ],
          },
        ],
      }),
    );
    write(
      'curso-0-java/module.json',
      JSON.stringify({ id: 'curso-0-java', description: 'Repaso.', lessons: ['01-java-hoy', '02-tipos'] }),
    );
    write('curso-0-java/lessons/01-java-hoy.md', lesson('java-hoy'));
    write('curso-0-java/questions/01-java-hoy.json', questions('java-hoy'));
    write('curso-0-java/lessons/02-tipos.md', lesson('tipos'));
    write('curso-0-java/questions/02-tipos.json', questions('tipos'));
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('builds the index with lesson summaries in module order', () => {
    const { index, errors } = compileContent(dir);

    assert.deepEqual(errors, []);
    const [java, http] = index.phases[0].modules;
    assert.equal(java.available, true);
    assert.equal(java.description, 'Repaso.');
    assert.deepEqual(
      java.lessons.map((l) => l.id),
      ['java-hoy', 'tipos'],
    );
    assert.equal(http.available, false);
    assert.deepEqual(http.lessons, []);
  });

  it('lists the question ids of each lesson in the index, to derive progress', () => {
    const { index } = compileContent(dir);

    assert.deepEqual(index.phases[0].modules[0].lessons[1].questionIds, ['tipos-1', 'tipos-2', 'tipos-3']);
  });

  it('returns full lessons with their questions', () => {
    const { lessons } = compileContent(dir);

    assert.equal(lessons.length, 2);
    assert.equal(lessons[0].moduleId, 'curso-0-java');
    assert.equal(lessons[0].questions.length, 3);
  });

  it('collects every question with its lesson for the daily review', () => {
    const { questions } = compileContent(dir);

    assert.equal(questions.length, 6);
    assert.deepEqual(
      { id: questions[3].id, moduleId: questions[3].moduleId, lessonId: questions[3].lessonId, lessonTitle: questions[3].lessonTitle },
      { id: 'tipos-1', moduleId: 'curso-0-java', lessonId: 'tipos', lessonTitle: 'Lección tipos' },
    );
  });

  it('renders the lesson Markdown to HTML at build time', () => {
    write(
      'curso-0-java/lessons/01-java-hoy.md',
      lesson('java-hoy').replace('## Idea central', '## Idea central\nUsa `jshell`.\n```java\nint a = 1;\n```'),
    );

    const [first] = compileContent(dir).lessons;

    assert.match(first.html, /<h2[^>]*>Por qué importa<\/h2>/);
    assert.match(first.html, /<code>jshell<\/code>/);
    assert.match(first.html, /<pre><code class="language-java"><span class="hljs-type">int<\/span>/);
    assert.equal('markdown' in first, false);
  });

  it('reports a lesson listed in module.json but missing on disk', () => {
    rmSync(join(dir, 'curso-0-java/lessons/02-tipos.md'));

    const { errors } = compileContent(dir);

    assert.ok(errors.some((e) => e.includes('02-tipos.md')));
  });

  it('reports a lesson on disk that module.json does not list', () => {
    write('curso-0-java/lessons/03-olvidada.md', lesson('olvidada'));

    const { errors } = compileContent(dir);

    assert.ok(errors.some((e) => e.includes('03-olvidada.md') && e.includes('module.json')));
  });

  it('reports a lesson without its questions file', () => {
    rmSync(join(dir, 'curso-0-java/questions/02-tipos.json'));

    const { errors } = compileContent(dir);

    assert.ok(errors.some((e) => e.includes('questions/02-tipos.json')));
  });

  it('reports question ids repeated across lessons', () => {
    write('curso-0-java/questions/02-tipos.json', questions('java-hoy'));

    const { errors } = compileContent(dir);

    assert.ok(errors.some((e) => e.includes('java-hoy-1') && e.includes('duplicated')));
  });

  it('reports a module.json whose id does not match its folder', () => {
    write('curso-0-java/module.json', JSON.stringify({ id: 'otro', lessons: ['01-java-hoy'] }));

    const { errors } = compileContent(dir);

    assert.ok(errors.some((e) => e.includes('curso-0-java/module.json')));
  });

  const tests = { repo: 'octocat/hello', workflow: 'curso-0.yml', branch: 'curso-0' };
  const project = { brief: 'proyectos/curso-0/README.md', time: '3–6 h', tests };
  const brief = `# Importador

## Para qué sirve
## Qué vas a aprender
## Qué necesitas
## Cómo empezar

Ejecuta \`mvn test\`.

## Objetivos

### Los comprueban los tests

- [ ] **Leer estados.** Con \`parse\`.
  - **A mano, con la guía de la academia:** la \`regla\` 1.

## Para tu portfolio
`;
  const writeProject = (overrides = {}) =>
    write(
      'curso-0-java/module.json',
      JSON.stringify({ id: 'curso-0-java', lessons: ['01-java-hoy', '02-tipos'], project: { ...project, ...overrides } }),
    );

  it('includes the practice project of a module in the index, with its title and objectives', () => {
    writeProject();
    write(project.brief, brief);

    const { index, errors } = compileContent(dir, dir);

    assert.deepEqual(errors, []);
    assert.deepEqual(index.phases[0].modules[0].project, {
      title: 'Importador',
      time: '3–6 h',
      tests,
      objectives: [{ id: 'leer-estados', title: 'Leer estados', tested: true }],
    });
    assert.equal(index.phases[0].modules[1].project, undefined);
  });

  it('renders the brief of each project to HTML', () => {
    writeProject();
    write(project.brief, brief);

    const { briefs } = compileContent(dir, dir);

    assert.equal(briefs.length, 1);
    assert.equal(briefs[0].moduleId, 'curso-0-java');
    assert.match(briefs[0].html, /<h2>Cómo empezar<\/h2>\n<p>Ejecuta <code>mvn test<\/code>/);
    assert.equal(briefs[0].objectives[0].html, 'Con <code>parse</code>.');
    assert.deepEqual(briefs[0].objectives[0].ways, [{ kind: 'guide', html: 'la <code>regla</code> 1.' }]);
    assert.match(briefs[0].htmlAfter, /^<h2>Para tu portfolio<\/h2>/);
  });

  it('reports an invalid practice project', () => {
    writeProject({ time: undefined });

    assert.deepEqual(compileContent(dir, dir).errors, ['curso-0-java/module.json: project.time is required']);
  });

  it('reports a brief that is missing or invalid, with its path', () => {
    writeProject();
    assert.deepEqual(compileContent(dir, dir).errors, [
      'proyectos/curso-0/README.md: file not found (project.brief in curso-0-java/module.json)',
    ]);

    write(project.brief, brief.replace('## Para tu portfolio', ''));
    assert.deepEqual(compileContent(dir, dir).errors, [
      'proyectos/curso-0/README.md: missing section "## Para tu portfolio"',
    ]);
  });

  it('reports tested objectives that nothing grades', () => {
    writeProject({ tests: undefined });
    write(project.brief, brief);

    assert.deepEqual(compileContent(dir, dir).errors, [
      'proyectos/curso-0/README.md: tested objectives need project.tests in module.json',
    ]);
  });

  it('reports workflow steps and tested objectives that do not match', () => {
    writeProject();
    write(project.brief, brief);
    write('.github/workflows/curso-0.yml', "steps:\n  - name: 'Objetivo: Leer estados'\n");
    assert.deepEqual(compileContent(dir, dir).errors, []);

    write('.github/workflows/curso-0.yml', "steps:\n  - name: 'Objetivo: Leer'\n");
    assert.deepEqual(compileContent(dir, dir).errors, [
      '.github/workflows/curso-0.yml: no step "Objetivo: Leer estados" (tested objective of proyectos/curso-0/README.md)',
      '.github/workflows/curso-0.yml: step "Objetivo: Leer" is not a tested objective of proyectos/curso-0/README.md',
    ]);
  });

  it('compiles the challenge of a module, which has no tests', () => {
    const own = brief.replace(/### Los comprueban los tests/, '### Los compruebas tú');
    write('proyectos/curso-0/RETO.md', own);
    const module = (challenge: object) =>
      write('curso-0-java/module.json', JSON.stringify({ id: 'curso-0-java', lessons: ['01-java-hoy', '02-tipos'], challenge }));
    module({ brief: 'proyectos/curso-0/RETO.md', time: '1 h' });
    const { index, briefs, errors } = compileContent(dir, dir);
    assert.deepEqual(errors, []);
    assert.equal(index.phases[0].modules[0].challenge?.time, '1 h');
    assert.equal(briefs[0].kind, 'reto');

    module({ brief: 'proyectos/curso-0/RETO.md', time: '1 h', tests });
    assert.deepEqual(compileContent(dir, dir).errors, [
      'curso-0-java/module.json: a challenge has no tests, the learner grades it',
    ]);
  });

  it('compiles the workshop of a module, and after which lesson each exercise starts', () => {
    const own = brief.replace(/### Los comprueban los tests/, '### Los compruebas tú');
    write('proyectos/curso-0/TALLER.md', own);
    const module = (workshop: object) =>
      write('curso-0-java/module.json', JSON.stringify({ id: 'curso-0-java', lessons: ['01-java-hoy', '02-tipos'], workshop }));
    module({ brief: 'proyectos/curso-0/TALLER.md', time: '12 h', after: '01-java-hoy' });
    const { index, briefs, errors } = compileContent(dir, dir);
    assert.deepEqual(errors, []);
    assert.equal(index.phases[0].modules[0].workshop?.after, 1);
    assert.equal(briefs[0].kind, 'taller');

    module({ brief: 'proyectos/curso-0/TALLER.md', time: '12 h', after: '09-nada' });
    assert.deepEqual(compileContent(dir, dir).errors, [
      'curso-0-java/module.json: workshop.after must be one of its lessons',
    ]);
  });

  it('reports a lesson that points to the project of a module without one', () => {
    write(
      'curso-0-java/lessons/01-java-hoy.md',
      lesson('java-hoy').replace('---\n## Por', 'outside: { open: a, how: b, learn: c, project: true }\n---\n## Por'),
    );

    assert.deepEqual(compileContent(dir).errors, [
      'curso-0-java/lessons/01-java-hoy.md: outside.project needs a project in curso-0-java/module.json',
    ]);
  });

  it('reports a lesson called "proyecto", the address of the project page', () => {
    write('curso-0-java/module.json', JSON.stringify({ id: 'curso-0-java', lessons: ['01-java-hoy', '02-tipos', '01-proyecto'] }));
    write('curso-0-java/lessons/01-proyecto.md', lesson('proyecto'));
    write('curso-0-java/questions/01-proyecto.json', questions('proyecto'));

    assert.deepEqual(compileContent(dir).errors, [
      'curso-0-java/lessons/01-proyecto.md: id "proyecto" is reserved for a page of the module',
    ]);
  });

  it('prefixes every error with the offending file', () => {
    write('curso-0-java/lessons/01-java-hoy.md', lesson('java-hoy').replace('minutes: 6', 'minutes: 60'));

    const { errors } = compileContent(dir);

    assert.ok(errors.some((e) => e.startsWith('curso-0-java/lessons/01-java-hoy.md:')));
  });
});
