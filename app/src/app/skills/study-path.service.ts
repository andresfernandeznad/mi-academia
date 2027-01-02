import { Injectable, inject, signal } from '@angular/core';
import { ActiveAccount } from '../account/active-account';
import { StudyPath } from '../content/content.model';

export const STUDY_PATH_STORAGE_KEY = 'mi-academia:path';

export const STUDY_PATHS: readonly { id: StudyPath; title: string }[] = [
  { id: 'full-stack', title: 'Full stack con IA' },
  { id: 'product', title: 'Product engineer' },
  { id: 'fde', title: 'Forward deployed engineer' },
  { id: 'both', title: 'Las dos salidas' },
];

/** What the learner wants to become: everything until they choose. Kept on this device and apart for each account. */
@Injectable({ providedIn: 'root' })
export class StudyPathService {
  private readonly key = [STUDY_PATH_STORAGE_KEY, inject(ActiveAccount).current?.key].filter(Boolean).join(':');
  private readonly path = signal<StudyPath>(this.read());
  readonly current = this.path.asReadonly();

  choose(path: StudyPath): void {
    this.path.set(path);
    try {
      localStorage.setItem(this.key, path);
    } catch {
      // Storage blocked (private mode): the choice lasts for this visit.
    }
  }

  private read(): StudyPath {
    try {
      const stored = localStorage.getItem(this.key);
      return STUDY_PATHS.find((path) => path.id === stored)?.id ?? 'both';
    } catch {
      return 'both';
    }
  }
}
