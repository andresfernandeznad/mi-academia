import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModuleSummary } from '../../src/app/content/content.model.ts';
import { compileInterviews, compileSimulation } from './compile-practice.ts';

const modules: ModuleSummary[] = [
  {
    id: 'http-apis',
    title: 'HTTP',
    hours: 1,
    available: true,
    lessons: [{ id: 'etag', title: 'ETag', minutes: 5, questionIds: [] }],
  },
];
const question = (id: string) => ({ id, type: 'quiz', prompt: '¿?', options: ['a', 'b'], answer: 0, explanation: '.' });
const simulation = {
  id: 'caida',
  kind: 'incident',
  title: 'Una caída',
  minutes: 30,
  modules: ['http-apis'],
  situation: 'Son las **10**.',
  steps: [
    { evidence: [{ title: 'Log', text: '504 <b>' }], question: question('s-1') },
    { intro: '`10:12`', question: question('s-2') },
    { question: question('s-3') },
  ],
  debrief: 'Primero, *parar*.',
  lessons: [{ module: 'http-apis', lesson: 'etag' }],
};

test('compiles a simulation with its texts as HTML and the titles of what to read', () => {
  const { simulation: compiled, errors } = compileSimulation('caida', simulation, modules);
  assert.deepEqual(errors, []);
  assert.match(compiled!.situation, /<strong>10<\/strong>/);
  assert.match(compiled!.steps[1].intro!, /<code>/);
  assert.deepEqual(compiled!.steps[0].exhibits, [{ title: 'Log', text: '504 <b>' }]);
  assert.deepEqual(compiled!.modules, [{ id: 'http-apis', title: 'HTTP' }]);
  assert.deepEqual(compiled!.lessons, [{ module: 'http-apis', lesson: 'etag', title: 'ETag' }]);
});

test('rejects what would leave the learner without comparison or with a dead link', () => {
  const broken = {
    ...simulation,
    kind: 'otro',
    modules: ['nada'],
    debrief: '',
    steps: [{ question: question('s-1') }, { evidence: [{ title: 'x' }], question: question('s-1') }],
    lessons: [{ module: 'http-apis', lesson: 'nada' }],
  };
  const { simulation: compiled, errors } = compileSimulation('otra', broken, modules);
  assert.equal(compiled, undefined);
  for (const text of ['id must be', 'kind', 'debrief', 'unknown module nada', 'unknown lesson http-apis/nada', 'evidence', 'at least 3', 'duplicated']) {
    assert.ok(errors.some((error) => error.includes(text)), `${text} in ${errors.join(' | ')}`);
  }
});

test('an interview needs a script per exit and criteria that lead to a module', () => {
  const rounds = [{ title: 'Uno', minutes: 10, ask: 'Pregunta.', criteria: [{ text: 'Sí.', module: 'http-apis' }] }];
  const all = ['full-stack', 'product', 'fde'].map((path) => ({ path, title: path, summary: '.', rounds }));
  assert.deepEqual(compileInterviews(all, modules).errors, []);
  assert.equal(compileInterviews(all, modules).interviews[0].rounds[0].criteria[0].module.title, 'HTTP');

  const { errors } = compileInterviews(
    [{ ...all[0], rounds: [{ ...rounds[0], criteria: [{ text: 'Sí.', module: 'nada' }] }] }, all[1]],
    modules,
  );
  assert.ok(errors.some((error) => error.includes('unknown module nada')));
  assert.ok(errors.some((error) => error.includes('fde')));
});
