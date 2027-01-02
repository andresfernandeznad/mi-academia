import { ModuleSummary, Skill } from '../content/content.model';
import { Evidence, pathSkills } from './skills';

const module = (id: string, track?: ModuleSummary['track']): ModuleSummary => ({
  id,
  title: id,
  hours: 1,
  available: true,
  lessons: [],
  ...(track && { track }),
});
const frontend: Skill = {
  id: 'frontend',
  title: 'Frontend',
  levels: { 'full-stack': 'core', product: 'core', fde: 'helpful' },
  modules: ['angular', 'react'],
};
const python: Skill = {
  id: 'python',
  title: 'Python',
  levels: { 'full-stack': 'helpful', product: 'none', fde: 'core' },
  modules: ['python'],
};
const modules = [module('angular'), module('react', 'product'), module('python', 'fde')];
const evidence = (proven: string[]) => (m: ModuleSummary): Evidence => (proven.includes(m.id) ? 'proven' : 'pending');

describe('pathSkills', () => {
  it('asks only for the modules of the chosen path', () => {
    const ids = (path: 'full-stack' | 'product') =>
      pathSkills([frontend], modules, path, evidence([])).core[0].modules.map((m) => m.module.id);

    expect(ids('full-stack')).toEqual(['angular']);
    expect(ids('product')).toEqual(['angular', 'react']);
  });

  it('is proven only when every module has evidence', () => {
    const state = (...proven: string[]) => pathSkills([frontend], modules, 'product', evidence(proven)).core[0].state;

    expect(state()).toBe('pending');
    expect(state('angular')).toBe('partial');
    expect(state('angular', 'react')).toBe('proven');
  });

  it('separates what a path needs from what helps, and leaves out the rest', () => {
    const fde = pathSkills([frontend, python], modules, 'fde', evidence([]));
    expect(fde.core.map((s) => s.id)).toEqual(['python']);
    expect(fde.helpful.map((s) => s.id)).toEqual(['frontend']);

    const product = pathSkills([frontend, python], modules, 'product', evidence([]));
    expect(product.core.map((s) => s.id)).toEqual(['frontend']);
    expect(product.helpful).toEqual([]);
  });

  it('joins both exits, with the most demanding level of each skill', () => {
    const both = pathSkills([frontend, python], modules, 'both', evidence([]));
    expect(both.core.map((s) => s.id)).toEqual(['frontend', 'python']);
    expect(both.core[0].modules.length).toBe(2);
  });

  it('shows where to learn a helpful skill even if its modules belong to another path', () => {
    const { helpful } = pathSkills([python], modules, 'full-stack', evidence([]));
    expect(helpful[0].modules.map((m) => m.module.id)).toEqual(['python']);
  });
});
