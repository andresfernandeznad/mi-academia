import { TestBed } from '@angular/core/testing';
import { ACTIVE_ACCOUNT_STORAGE_KEY } from '../account/active-account';
import { ProjectRef } from '../content/content.model';
import { LEARNER_REPO_STORAGE_KEY, LearnerRepoService } from './learner-repo.service';

const own: ProjectRef = { repo: 'helpdesk-ia', workflow: 'm.yml', branch: 'm', grader: 'octocat/base' };

describe('LearnerRepoService', () => {
  const start = (login?: string) => {
    if (login) localStorage.setItem(ACTIVE_ACCOUNT_STORAGE_KEY, JSON.stringify({ key: `github:${login}`, login }));
    else localStorage.removeItem(ACTIVE_ACCOUNT_STORAGE_KEY);
    TestBed.resetTestingModule();
    return TestBed.inject(LearnerRepoService);
  };
  const forget = () =>
    ['', ':github:ana', ':github:luis'].forEach((suffix) => localStorage.removeItem(LEARNER_REPO_STORAGE_KEY + suffix));

  beforeEach(forget);
  afterEach(() => {
    forget();
    localStorage.removeItem(ACTIVE_ACCOUNT_STORAGE_KEY);
  });

  it('leaves projects with a fixed repository as they are', () => {
    const fixed: ProjectRef = { repo: 'octocat/hello', workflow: 'm.yml', branch: 'm' };
    expect(start().resolve(fixed)).toBe(fixed);
  });

  it('looks in the GitHub account of the learner', () => {
    expect(start('ana').resolve(own)?.repo).toBe('ana/helpdesk-ia');
    expect(start('luis').resolve(own)?.repo).toBe('luis/helpdesk-ia');
  });

  it('does not guess without a GitHub login', () => {
    expect(start().resolve(own)).toBeUndefined();
    expect(start('ana@example.com').resolve(own)).toBeUndefined();
  });

  it.each([
    ['ana', 'ana/helpdesk-ia'],
    ['ana/otro', 'ana/otro'],
    [' https://github.com/ana/otro/ ', 'ana/otro'],
    ['github.com/ana/otro.git', 'ana/otro'],
  ])('accepts %s and remembers it', (text, repo) => {
    expect(start().choose(own, text)).toBe(true);
    expect(start().resolve(own)?.repo).toBe(repo);
  });

  it.each(['', 'a b', 'https://example.com/ana/otro', 'ana/otro/tree'])('rejects "%s"', (text) => {
    const service = start();
    expect(service.choose(own, text)).toBe(false);
    expect(service.resolve(own)).toBeUndefined();
  });

  it('keeps the choice of each account apart', () => {
    start('ana').choose(own, 'ana/otro');
    expect(start('luis').resolve(own)?.repo).toBe('luis/helpdesk-ia');
  });
});
