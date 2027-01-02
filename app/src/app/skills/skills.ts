import { ModuleSummary, Skill, SkillLevel, StudyPath } from '../content/content.model';

/**
 * What proves a module. `proven`: its project has passed the original tests. `delivered`: its project
 * has no tests, and the learner published it and graded it. `pending`: none of that yet. `soon`: no
 * content, or without project yet. Reading lessons and ticking objectives by hand never count.
 */
export type Evidence = 'proven' | 'delivered' | 'pending' | 'soon';

export interface SkillProgress {
  id: string;
  title: string;
  state: 'proven' | 'partial' | 'pending';
  /** Modules with a proof, and how many of those the learner graded. */
  proven: number;
  delivered: number;
  modules: { module: ModuleSummary; evidence: Evidence }[];
}

export function isInPath(module: ModuleSummary, path: StudyPath): boolean {
  return !module.track || path === 'both' || module.track === path;
}

/** Following both exits, a skill is as important as it is for the one that needs it most. */
function levelOf({ levels }: Skill, path: StudyPath): SkillLevel {
  if (path !== 'both') return levels[path];
  const both = [levels.product, levels.fde];
  return both.includes('core') ? 'core' : both.includes('helpful') ? 'helpful' : 'none';
}

/** The skills that a path needs and the ones that help, with the evidence of each module. */
export function pathSkills(
  skills: readonly Skill[],
  modules: readonly ModuleSummary[],
  path: StudyPath,
  evidenceOf: (module: ModuleSummary) => Evidence,
): Record<'core' | 'helpful', SkillProgress[]> {
  const progress = (skill: Skill): SkillProgress => {
    const all = modules.filter((module) => skill.modules.includes(module.id));
    const inPath = all.filter((module) => isInPath(module, path));
    const rows = (inPath.length > 0 ? inPath : all).map((module) => ({ module, evidence: evidenceOf(module) }));
    const delivered = rows.filter((row) => row.evidence === 'delivered').length;
    const proven = rows.filter((row) => row.evidence === 'proven').length + delivered;
    const state = proven === 0 ? 'pending' : proven < rows.length ? 'partial' : 'proven';
    return { id: skill.id, title: skill.title, state, proven, delivered, modules: rows };
  };
  const at = (level: 'core' | 'helpful') => skills.filter((skill) => levelOf(skill, path) === level).map(progress);
  return { core: at('core'), helpful: at('helpful') };
}
