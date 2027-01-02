import { ContentIndex, Lesson, ProjectBrief, ProjectSummary } from './content.model';

export const indexFixture: ContentIndex = {
  title: 'Roadmap de prueba',
  phases: [
    {
      id: 'arranque',
      title: '0. Arranque',
      modules: [
        {
          id: 'curso-0-java',
          title: 'Java esencial',
          hours: 15,
          available: true,
          description: 'Repaso de Java moderno.',
          lessons: [
            { id: 'java-hoy', title: 'Java hoy', minutes: 8, questionIds: ['java-hoy-1', 'java-hoy-2'] },
            { id: 'tipos', title: 'Tipos y texto', minutes: 7, questionIds: ['tipos-1', 'tipos-2'] },
          ],
        },
      ],
    },
    {
      id: 'fundamentos',
      title: '1. Fundamentos',
      modules: [{ id: 'http-apis', title: 'HTTP y APIs a fondo', hours: 15, available: false, lessons: [] }],
    },
  ],
};

export const lessonFixture: Lesson = {
  id: 'java-hoy',
  moduleId: 'curso-0-java',
  title: 'Java hoy',
  minutes: 8,
  sources: ['https://dev.java/learn/'],
  html: '<h2>Por qué importa</h2><p>Texto de la lección.</p><pre><code class="language-java">int a = 1;</code></pre>',
  questions: [
    { id: 'java-hoy-1', type: 'quiz', prompt: '¿JShell?', options: ['REPL', 'IDE'], answer: 0, explanation: '.' },
    { id: 'java-hoy-2', type: 'find-the-bug', prompt: '¿Línea?', code: 'a\nb', answer: 2, explanation: '.' },
  ],
};

export const projectFixture: ProjectSummary = {
  title: 'Importador de tickets',
  time: '3–6 h',
  tests: { repo: 'octocat/hello', workflow: 'curso-0.yml', branch: 'curso-0' },
  objectives: [
    { id: 'leer', title: 'Leer prioridades', tested: true },
    { id: 'importar', title: 'Importar', tested: true },
    { id: 'publicalo', title: 'Publícalo', tested: false },
  ],
};

export const briefFixture: ProjectBrief = {
  moduleId: 'curso-0-java',
  kind: 'proyecto',
  title: 'Importador de tickets',
  html: '<p>Una CLI.</p><h2>Cómo empezar</h2><pre><code>mvn test</code></pre>',
  objectives: projectFixture.objectives.map((objective) => ({
    ...objective,
    html: `Detalle de ${objective.id}.`,
    ways: [{ kind: 'docs', html: '<a href="https://dev.java/learn/">dev.java</a>' }],
  })),
  htmlAfter: '<h2>Para tu portfolio</h2>',
};

/** The same index with a practice project in its first module. */
export const indexWithProjectFixture: ContentIndex = {
  ...indexFixture,
  phases: indexFixture.phases.map((phase, i) =>
    i === 0 ? { ...phase, modules: phase.modules.map((module) => ({ ...module, project: projectFixture })) } : phase,
  ),
};
