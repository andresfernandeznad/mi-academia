import { Injectable, computed, inject, signal } from '@angular/core';
import { Grade } from '../quiz/grading';
import { DailyLimit } from './daily-limit';
import { CardState, Rating, dueCards, review, supersedes } from './leitner';
import { ReviewRepository } from './review.repository';
import { NOW, TODAY } from './today';

/** How a first answer inside a lesson maps to a Leitner rating. */
const FIRST_RATING: Record<Grade, Rating> = {
  correct: 'easy',
  incorrect: 'failed',
  'self-assessed': 'unsure',
};

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly repository = inject(ReviewRepository);
  private readonly clock = inject(TODAY);
  private readonly now = inject(NOW);
  private readonly limit = inject(DailyLimit);

  private readonly cards = signal<ReadonlyMap<string, CardState>>(new Map());
  private readonly day = signal(this.clock());
  /** The day of the last look at the clock, so that what depends on it changes with it. */
  readonly today = this.day.asReadonly();

  readonly due = computed(() => dueCards([...this.cards().values()], this.today()));
  /** Reviews left before today's limit; there may be more, or fewer, cards due. */
  readonly leftToday = computed(() => this.limit.leftOn(this.today()));
  readonly allCards = computed(() => [...this.cards().values()]);

  /** Bumps on every change made on this device (not on cards applied from the server). */
  readonly localChanges = signal(0);

  /** Resolves once stored progress is loaded; writes wait for it so they never overwrite unseen cards. */
  readonly ready: Promise<void> = this.repository.load().then((cards) => {
    this.cards.set(new Map(cards.map((card) => [card.questionId, card])));
  });

  /** Call when the app comes back to the foreground: the day may have changed. */
  refreshToday(): void {
    this.day.set(this.clock());
  }

  /** Only the first answer creates a card; re-reading a lesson never moves an existing one. */
  async recordFirstAnswer(questionId: string, grade: Grade): Promise<void> {
    await this.ready;
    if (this.cards().has(questionId)) return;
    await this.storeLocalChange(review(undefined, FIRST_RATING[grade], questionId, this.clock()));
  }

  async rate(questionId: string, rating: Rating): Promise<void> {
    await this.ready;
    // Before storing, which waits for the disk: otherwise the question beyond the limit would flash meanwhile.
    this.limit.spend(this.clock());
    await this.storeLocalChange(review(this.cards().get(questionId), rating, questionId, this.clock()));
  }

  /** Another round on top of today's limit, when the learner asks for it. */
  reviewMoreToday(): void {
    this.refreshToday();
    this.limit.renew(this.clock());
  }

  /** Newer cards from another device. Not a local change, or every download would trigger an upload. */
  async applyRemote(cards: readonly CardState[]): Promise<void> {
    await this.ready;
    for (const card of cards) await this.storeIfNewer(card);
  }

  /** Cards the learner brings into this account from this same device: a local change, so it syncs. */
  async adopt(cards: readonly CardState[]): Promise<void> {
    await this.applyRemote(cards);
    this.localChanges.update((n) => n + 1);
  }

  /**
   * The learner may answer while cards arrive, so each one is compared with what is there right
   * now. It goes to disk before memory: a card that failed to save must not look saved on retry.
   */
  private async storeIfNewer(card: CardState): Promise<void> {
    const isNewer = () => supersedes(card, this.cards().get(card.questionId));
    if (!isNewer()) return;
    await this.repository.save(card);
    if (isNewer()) this.cards.update((cards) => new Map(cards).set(card.questionId, card));
  }

  private async storeLocalChange(card: CardState): Promise<void> {
    await this.store({ ...card, updatedAt: this.now() });
    this.localChanges.update((n) => n + 1);
  }

  private async store(card: CardState): Promise<void> {
    this.cards.update((cards) => new Map(cards).set(card.questionId, card));
    await this.repository.save(card);
  }
}
