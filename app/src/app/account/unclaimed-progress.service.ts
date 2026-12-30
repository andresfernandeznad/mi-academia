import { Injectable, computed, inject, signal } from '@angular/core';
import { ReviewService } from '../review/review.service';
import { StudyDaysService } from '../study-days/study-days.service';
import { ActiveAccount } from './active-account';
import { UnclaimedProgressStore } from './unclaimed-progress.store';

export interface UnclaimedSummary {
  cards: number;
  days: number;
}

const declinedKey = (accountKey: string) => `mi-academia:unclaimed-declined:${accountKey}`;

/**
 * Progress saved on this device without account. Only the learner knows whose it is, so it joins
 * the active account when they confirm it, never on its own. Once claimed, no other account sees it.
 */
@Injectable({ providedIn: 'root' })
export class UnclaimedProgressService {
  private readonly account = inject(ActiveAccount).current;
  private readonly store = inject(UnclaimedProgressStore);
  private readonly reviews = inject(ReviewService);
  private readonly studyDays = inject(StudyDaysService);

  /** What there is to claim; null when there is nothing, or no account to claim it. */
  readonly found = signal<UnclaimedSummary | null>(null);
  readonly busy = signal(false);
  readonly failed = signal(false);
  private readonly declined = signal(this.readDeclined());
  /** Ask proactively. After declining, the account page still offers it. */
  readonly asking = computed(() => this.found() !== null && !this.declined());

  readonly ready: Promise<void> = this.look();

  async claim(): Promise<void> {
    if (!this.account || this.busy()) return;
    this.busy.set(true);
    this.failed.set(false);
    try {
      const progress = await this.store.load();
      // Copy first and remove last: if anything fails in between, the original is still there and
      // claiming again is harmless.
      await this.reviews.adopt(progress.cards);
      await this.studyDays.adopt(progress.days);
      await this.store.remove(progress);
      this.found.set(null);
      this.writeDeclined(false);
    } catch {
      this.failed.set(true);
    } finally {
      this.busy.set(false);
    }
  }

  decline(): void {
    this.writeDeclined(true);
  }

  private async look(): Promise<void> {
    if (!this.account) return;
    try {
      const { cards, days } = await this.store.load();
      if (cards.length + days.length > 0) this.found.set({ cards: cards.length, days: days.length });
    } catch {
      // Unreadable now: nothing is lost, and the next start looks again.
    }
  }

  private readDeclined(): boolean {
    try {
      return this.account !== null && localStorage.getItem(declinedKey(this.account.key)) !== null;
    } catch {
      return false;
    }
  }

  private writeDeclined(declined: boolean): void {
    this.declined.set(declined);
    if (!this.account) return;
    try {
      if (declined) localStorage.setItem(declinedKey(this.account.key), '1');
      else localStorage.removeItem(declinedKey(this.account.key));
    } catch {
      // Storage blocked: the choice lasts for this visit.
    }
  }
}
