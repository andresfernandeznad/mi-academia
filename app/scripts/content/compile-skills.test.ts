import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { ModuleSummary, Phase } from '../../src/app/content/content.model.ts';
import { compileSkills } from './compile-skills.ts';

const phase = (id: string, ...modules: string[]): Phase => ({
  id,
  title: id,
  modules: modules.map((m): ModuleSummary => ({ id: m, title: m, hours: 1, available: false, lessons: [] })),
});
const phases = [phase('p0', 'java'), phase('p1', 'http', 'sql', 'spring')];

const table = (...rows: string[]) => `# Sector

| Otra | Tabla |
| --- | --- |

## Qué pide el sector y dónde se aprende

| Se pide | Full stack | Product engineer | FDE | Módulos |
| --- | --- | --- | --- | --- |
${rows.join('\n')}

Los niveles son una valoración.
`;

describe('compileSkills', () => {
  it('reads levels and expands module ranges', () => {
    const { skills, errors } = compileSkills(
      table('| Backend, datos y APIs | Sí | Sí, a menudo React | A veces | 0.1, 1.1–1.2 |', '| Python | No | Ayuda | Central | 1.3 |'),
      phases,
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(skills, [
      {
        id: 'backend-datos-y-apis',
        title: 'Backend, datos y APIs',
        levels: { 'full-stack': 'core', product: 'core', fde: 'helpful' },
        modules: ['java', 'http', 'sql'],
      },
      { id: 'python', title: 'Python', levels: { 'full-stack': 'none', product: 'helpful', fde: 'core' }, modules: ['spring'] },
    ]);
  });

  it('rejects unknown levels and modules, and modules that prove nothing', () => {
    const { errors } = compileSkills(table('| Backend | Quizá | Sí | Sí | 0.1, 1.1–1.9, x |'), phases);
    assert.deepEqual(errors, [
      'skill "Backend": unknown level "Quizá"',
      'skill "Backend": unknown module 1.4',
      'skill "Backend": cannot read module "x"',
    ]);
    assert.deepEqual(compileSkills(table('| Backend | Sí | Sí | Sí | 0.1, 1.1–1.2 |'), phases).errors, [
      'module 1.3 (spring) is not in the skills table',
    ]);
  });

  it('says so when the table is missing', () => {
    assert.match(compileSkills('# Sector', phases).errors[0], /needs a table under/);
  });
});
