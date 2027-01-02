import { Injectable, inject } from '@angular/core';
import { ActiveAccount, databaseName } from '../account/active-account';
import { IndexedDbReviewRepository } from './indexed-db-review.repository';
import { CardState } from './leitner';

/**
 * Port for review progress. The abstract class doubles as the DI token, so the storage
 * (IndexedDB now, plus Supabase sync later) changes without touching the review logic.
 * Falls back to memory where IndexedDB does not exist (jsdom in unit tests).
 */
@Injectable({
  providedIn: 'root',
  useFactory: () =>
    typeof indexedDB !== 'undefined'
      ? new IndexedDbReviewRepository(indexedDB, databaseName(inject(ActiveAccount).current))
      : new InMemoryReviewRepository(),
})
export abstract class ReviewRepository {
  abstract load(): Promise<CardState[]>;
  abstract save(card: CardState): Promise<void>;
  abstract clear(): Promise<void>;
}

/** Keeps cards for the current session only; also the test double. */
export class InMemoryReviewRepository extends ReviewRepository {
  private readonly cards = new Map<string, CardState>();

  constructor(initial: CardState[] = []) {
    super();
    for (const card of initial) this.cards.set(card.questionId, card);
  }

  async load(): Promise<CardState[]> {
    return [...this.cards.values()];
  }

  async save(card: CardState): Promise<void> {
    this.cards.set(card.questionId, card);
  }

  async clear(): Promise<void> {
    this.cards.clear();
  }
}
