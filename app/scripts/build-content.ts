// Validates ../content and writes the compiled JSON the app serves under /content.
// Runs before `ng serve` / `ng build`; any content error fails the build.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compileContent } from './content/compile-content.ts';
import { GUIDES, compileGuide } from './content/compile-guides.ts';
import { compileSearch } from './content/compile-search.ts';
import { compileSkills } from './content/compile-skills.ts';

const contentDir = resolve(import.meta.dirname, '../../content');
const outDir = resolve(import.meta.dirname, '../generated/content');

const { index, lessons, questions, briefs, errors } = compileContent(contentDir);
const sector = compileSkills(readFileSync(join(contentDir, '../docs/SECTOR.md'), 'utf8'), index.phases);
errors.push(...sector.errors.map((error) => `docs/SECTOR.md: ${error}`));

const guides = GUIDES.map((entry) => compileGuide(entry, readFileSync(join(contentDir, '..', entry.file), 'utf8')));
errors.push(...guides.flatMap((result) => result.errors));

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
const modules = index.phases.flatMap((phase) => phase.modules);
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
