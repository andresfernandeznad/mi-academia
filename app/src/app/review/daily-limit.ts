import { Injectable, inject, signal } from '@angular/core';
import { ActiveAccount, databaseName } from '../account/active-account';

/** Reviews per day before the app says "enough": about 10 minutes at half a minute each. */
export const DAILY_LIMIT = 20;

interface Allowance {
  /** Local calendar day ("YYYY-MM-DD") it belongs to; any other day starts from the full limit. */
  day: string;
  left: number;
}

/**
 * How many reviews are left today. It only decides when to stop: the cards beyond the limit stay due,
 * untouched, for the next days. It lives on the device, per account, and does not sync, so a second
 * device offers its own round. That is harmless, because the cards already reviewed do sync.
 */
@Injectable({ providedIn: 'root' })
export class DailyLimit {
  private readonly key = `${databaseName(inject(ActiveAccount).current)}:review-limit`;
  private readonly allowance = signal<Allowance | null>(this.read());

  leftOn(day: string): number {
    const allowance = this.allowance();
    return allowance?.day === day ? allowance.left : DAILY_LIMIT;
  }

  spend(day: string): void {
    this.set({ day, left: Math.max(this.leftOn(day) - 1, 0) });
  }

  /** Another full round for a learner who wants to keep going. */
  renew(day: string): void {
    this.set({ day, left: DAILY_LIMIT });
  }

  private set(allowance: Allowance): void {
    this.allowance.set(allowance);
    try {
      localStorage.setItem(this.key, JSON.stringify(allowance));
    } catch {
      // Storage blocked or full: the limit still works until the app reloads.
    }
  }

  private read(): Allowance | null {
    try {
      const stored = JSON.parse(localStorage.getItem(this.key) ?? 'null') as Partial<Allowance> | null;
      return typeof stored?.day === 'string' && Number.isInteger(stored.left) && stored.left! >= 0
        ? { day: stored.day, left: stored.left! }
        : null;
    } catch {
      return null;
    }
  }
}
