import { Injectable, inject, signal } from '@angular/core';
import { ActiveAccount } from '../account/active-account';

export const OBJECTIVES_STORAGE_KEY = 'mi-academia:objectives';

type Ticks = Record<string, string[]>;

/**
 * Objectives that the learner ticks by hand, by module. Kept on this device and apart for each
 * account; they do not sync yet.
 */
@Injectable({ providedIn: 'root' })
export class ObjectivesService {
  private readonly key = [OBJECTIVES_STORAGE_KEY, inject(ActiveAccount).current?.key].filter(Boolean).join(':');
  private readonly ticks = signal<Ticks>(this.read());

  ticked(moduleId: string): ReadonlySet<string> {
    return new Set(this.ticks()[moduleId]);
  }

  set(moduleId: string, objectiveId: string, done: boolean): void {
    // Read again: another tab may have ticked something since this one started.
    const all = this.read(this.ticks());
    const others = (all[moduleId] ?? []).filter((id) => id !== objectiveId);
    this.ticks.set({ ...all, [moduleId]: done ? [...others, objectiveId] : others });
    try {
      localStorage.setItem(this.key, JSON.stringify(this.ticks()));
    } catch {
      // Storage blocked (private mode): the ticks last for this visit.
    }
  }

  /** Everything that is ticked, by module, for the backup. */
  all(): Ticks {
    return this.ticks();
  }

  merge(other: Ticks): void {
    for (const [moduleId, ids] of Object.entries(other)) for (const id of ids) this.set(moduleId, id, true);
  }

  private read(fallback: Ticks = {}): Ticks {
    try {
      const all: unknown = JSON.parse(localStorage.getItem(this.key) ?? 'null');
      if (typeof all !== 'object' || all === null) return fallback;
      return Object.fromEntries(Object.entries(all).filter(([, ids]) => Array.isArray(ids)));
    } catch {
      return fallback;
    }
  }
}
