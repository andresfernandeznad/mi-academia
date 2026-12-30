import { Injectable } from '@angular/core';
import type { CardState } from '../review/leitner';
import { IndexedDbUnclaimedProgressStore } from './indexed-db-unclaimed-progress.store';

export interface UnclaimedProgress {
  cards: CardState[];
  days: string[];
}

/** Port: the progress saved on this device without account, seen from an account that may claim it. */
@Injectable({
  providedIn: 'root',
  useFactory: () =>
    typeof indexedDB !== 'undefined' ? new IndexedDbUnclaimedProgressStore() : new InMemoryUnclaimedProgressStore(),
})
export abstract class UnclaimedProgressStore {
  abstract load(): Promise<UnclaimedProgress>;
  /** Removes exactly this progress; anything saved or changed after it was loaded stays. */
  abstract remove(progress: UnclaimedProgress): Promise<void>;
}

/** Test double, and fallback where IndexedDB does not exist. */
export class InMemoryUnclaimedProgressStore extends UnclaimedProgressStore {
  constructor(private progress: UnclaimedProgress = { cards: [], days: [] }) {
    super();
  }

  async load(): Promise<UnclaimedProgress> {
    return this.progress;
  }

  async remove({ cards, days }: UnclaimedProgress): Promise<void> {
    this.progress = {
      cards: this.progress.cards.filter((card) => !cards.includes(card)),
      days: this.progress.days.filter((day) => !days.includes(day)),
    };
  }
}
