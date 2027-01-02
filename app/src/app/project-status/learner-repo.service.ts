import { Injectable, inject, signal } from '@angular/core';
import { ActiveAccount } from '../account/active-account';
import { ProjectRef } from '../content/content.model';

export const LEARNER_REPO_STORAGE_KEY = 'mi-academia:repos';

const FULL_NAME = /^[\w.-]+\/[\w.-]+$/;
const LOGIN = /^[a-z\d-]+$/i;

/**
 * Where each learner keeps the projects that live in their own repository. By default, in the
 * GitHub account they signed in with; they can point to another one. Kept on this device and
 * apart for each account.
 */
@Injectable({ providedIn: 'root' })
export class LearnerRepoService {
  private readonly account = inject(ActiveAccount).current;
  private readonly key = [LEARNER_REPO_STORAGE_KEY, this.account?.key].filter(Boolean).join(':');
  private readonly chosen = signal<Record<string, string>>(this.read());

  /** The project with its full "owner/name", or undefined while nobody has said whose it is. */
  resolve(project: ProjectRef): ProjectRef | undefined {
    if (!project.grader || project.repo.includes('/')) return project;
    const login = this.account && LOGIN.test(this.account.login) ? this.account.login : undefined;
    const repo = this.chosen()[project.repo] ?? (login && `${login}/${project.repo}`);
    return repo ? { ...project, repo } : undefined;
  }

  /** Accepts "owner", "owner/name" or the address of the repository. False if it is none of them. */
  choose(project: ProjectRef, text: string): boolean {
    const typed = text
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
      .replace(/(\.git)?\/*$/, '');
    const repo = LOGIN.test(typed) ? `${typed}/${project.repo}` : typed;
    if (!FULL_NAME.test(repo)) return false;
    this.store({ ...this.chosen(), [project.repo]: repo });
    return true;
  }

  /** What is already chosen on this device wins. */
  merge(other: Record<string, string>): void {
    const valid = Object.entries(other).filter(([, repo]) => FULL_NAME.test(repo));
    this.store({ ...Object.fromEntries(valid), ...this.chosen() });
  }

  private store(repos: Record<string, string>): void {
    this.chosen.set(repos);
    try {
      localStorage.setItem(this.key, JSON.stringify(this.chosen()));
    } catch {
      // Storage blocked (private mode): the choice lasts for this visit.
    }
  }

  /** The repositories that the learner chose, by project, for the backup. */
  all(): Record<string, string> {
    return this.chosen();
  }

  private read(): Record<string, string> {
    try {
      const all: unknown = JSON.parse(localStorage.getItem(this.key) ?? '{}');
      if (typeof all !== 'object' || all === null) return {};
      return Object.fromEntries(Object.entries(all).filter(([, repo]) => typeof repo === 'string' && FULL_NAME.test(repo)));
    } catch {
      return {};
    }
  }
}
