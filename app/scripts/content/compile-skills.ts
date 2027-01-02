import type { Phase, Skill, SkillLevel } from '../../src/app/content/content.model.ts';
import { slugify } from './validators.ts';

const HEADING = '## Qué pide el sector y dónde se aprende';
/** Columns of the table, between the skill and its modules. */
const PATHS: (keyof Skill['levels'])[] = ['full-stack', 'product', 'fde'];
const LEVELS: Record<string, SkillLevel> = { Sí: 'core', Central: 'core', Ayuda: 'helpful', 'A veces': 'helpful', No: 'none' };

/**
 * Reads the skills from the table of docs/SECTOR.md, so that the quarterly review of that document
 * also updates the app. Modules are written as "1.1, 2.1–2.4": phase and position in the roadmap.
 */
export function compileSkills(markdown: string, phases: Phase[]): { skills: Skill[]; errors: string[] } {
  const section = markdown.replace(/\r\n/g, '\n').split(`${HEADING}\n`)[1]?.split('\n## ')[0] ?? '';
  const rows = section
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
  if (rows.length === 0) return { skills: [], errors: [`needs a table under "${HEADING}"`] };

  const errors: string[] = [];
  const codes = new Map<string, string>(phases.flatMap((phase, p) => phase.modules.map((module, m) => [`${p}.${m + 1}`, module.id] as const)));

  const skills = rows.map((cells): Skill => {
    const title = cells[0];
    const fail = (message: string) => errors.push(`skill "${title}": ${message}`);
    const levels = Object.fromEntries(
      PATHS.map((path, i) => {
        // "Sí, a menudo React": what follows the comma is a note for whoever reads the document.
        const level = LEVELS[(cells[i + 1] ?? '').split(',')[0]];
        if (!level) fail(`unknown level "${cells[i + 1] ?? ''}"`);
        return [path, level];
      }),
    ) as Skill['levels'];

    const modules: string[] = [];
    for (const part of (cells[PATHS.length + 1] ?? '').split(',').map((text) => text.trim())) {
      const range = /^(\d+)\.(\d+)(?:[–-](\d+)\.(\d+))?$/.exec(part);
      if (!range || (range[3] && range[3] !== range[1])) {
        fail(`cannot read module "${part}"`);
        continue;
      }
      for (let m = Number(range[2]); m <= Number(range[4] ?? range[2]); m++) {
        const code = `${range[1]}.${m}`;
        const id = codes.get(code);
        if (!id) {
          fail(`unknown module ${code}`);
          break;
        }
        modules.push(id);
      }
    }
    return { id: slugify(title), title, levels, modules };
  });

  if (errors.length === 0) {
    const proved = new Set(skills.flatMap((skill) => skill.modules));
    for (const [code, id] of codes) if (!proved.has(id)) errors.push(`module ${code} (${id}) is not in the skills table`);
  }
  return { skills, errors };
}
