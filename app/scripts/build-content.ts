// Validates ../content and writes the compiled JSON the app serves under /content.
// Runs before `ng serve` / `ng build`; any content error fails the build.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compileContent } from './content/compile-content.ts';
import { GUIDES, compileGuide } from './content/compile-guides.ts';
import { compileInterviews, compileSimulation } from './content/compile-practice.ts';
import { compileSearch } from './content/compile-search.ts';
import { compileSkills } from './content/compile-skills.ts';

const contentDir = resolve(import.meta.dirname, '../../content');
const outDir = resolve(import.meta.dirname, '../generated/content');

const { index, lessons, questions, briefs, errors } = compileContent(contentDir);
const sector = compileSkills(readFileSync(join(contentDir, '../docs/SECTOR.md'), 'utf8'), index.phases);
errors.push(...sector.errors.map((error) => `docs/SECTOR.md: ${error}`));

const guides = GUIDES.map((entry) => compileGuide(entry, readFileSync(join(contentDir, '..', entry.file), 'utf8')));
errors.push(...guides.flatMap((result) => result.errors));

const modules = index.phases.flatMap((phase) => phase.modules);
const readPractice = (file: string): unknown => {
  try {
    return JSON.parse(readFileSync(join(contentDir, file), 'utf8'));
  } catch (error) {
    errors.push(`${file}: ${(error as Error).message}`);
    return undefined;
  }
};
const questionIds = new Set(questions.map((question) => question.id));
const simulations = readdirSync(join(contentDir, 'simulacros'))
  .filter((name) => name.endsWith('.json'))
  .flatMap((name) => {
    const file = `simulacros/${name}`;
    const { simulation, errors: found } = compileSimulation(name.slice(0, -5), readPractice(file), modules, questionIds);
    errors.push(...found.map((error) => `${file}: ${error}`));
    return simulation ?? [];
  });
const interviews = compileInterviews(readPractice('entrevistas.json'), modules);
errors.push(...interviews.errors.map((error) => `entrevistas.json: ${error}`));

if (errors.length > 0) {
  console.error(`Content has ${errors.length} error(s) in ${contentDir}:`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'index.json'), JSON.stringify(index));
writeFileSync(join(outDir, 'competencias.json'), JSON.stringify(sector.skills));
writeFileSync(join(outDir, 'guias.json'), JSON.stringify(guides.map((result) => result.guide)));
writeFileSync(join(outDir, 'simulacros.json'), JSON.stringify(simulations));
writeFileSync(join(outDir, 'entrevistas.json'), JSON.stringify(interviews.interviews));
writeFileSync(join(outDir, 'busqueda.json'), JSON.stringify(compileSearch(modules, lessons, briefs)));
writeFileSync(join(outDir, 'questions.json'), JSON.stringify(questions));
for (const lesson of lessons) {
  const moduleDir = join(outDir, lesson.moduleId);
  mkdirSync(moduleDir, { recursive: true });
  writeFileSync(join(moduleDir, `${lesson.id}.json`), JSON.stringify(lesson));
}
for (const brief of briefs) {
  mkdirSync(join(outDir, brief.moduleId), { recursive: true });
  writeFileSync(join(outDir, brief.moduleId, `${brief.kind}.json`), JSON.stringify(brief));
}

console.log(`Content OK: ${lessons.length} lesson(s) written to ${outDir}`);
