import { Injectable, inject, signal } from '@angular/core';
import { ActiveAccount } from '../account/active-account';

export const PORTFOLIO_STORAGE_KEY = 'mi-academia:portfolio';

/** What the learner writes about one exercise. */
export interface PortfolioEntry {
  included: boolean;
  problem: string;
  decision: string;
  authorship: string;
  url: string;
}

export interface PortfolioDraft {
  name: string;
  headline: string;
  github: string;
  /** By exerciseKey. */
  entries: Record<string, PortfolioEntry>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const areTexts = (...values: unknown[]) => values.every((value) => typeof value === 'string');

export const isPortfolioDraft = (value: unknown): value is PortfolioDraft =>
  isRecord(value) &&
  areTexts(value['name'], value['headline'], value['github']) &&
  isRecord(value['entries']) &&
  Object.values(value['entries']).every(
    (entry) =>
      isRecord(entry) &&
      typeof entry['included'] === 'boolean' &&
      areTexts(entry['problem'], entry['decision'], entry['authorship'], entry['url']),
  );

/** Draft of the public page. Kept on this device and apart for each account: nothing is published from here. */
@Injectable({ providedIn: 'root' })
export class PortfolioService {
  private readonly account = inject(ActiveAccount).current;
  private readonly key = [PORTFOLIO_STORAGE_KEY, this.account?.key].filter(Boolean).join(':');
  private readonly stored = signal<PortfolioDraft>(this.read());
  readonly draft = this.stored.asReadonly();

  entry(exercise: string): PortfolioEntry | undefined {
    return this.stored().entries[exercise];
  }

  change(changes: Partial<Omit<PortfolioDraft, 'entries'>>): void {
    this.store({ ...this.stored(), ...changes });
  }

  changeEntry(exercise: string, changes: Partial<PortfolioEntry>): void {
    const entry = { included: false, problem: '', decision: '', authorship: '', url: '', ...this.entry(exercise), ...changes };
    this.store({ ...this.stored(), entries: { ...this.stored().entries, [exercise]: entry } });
  }

  /** What is already written on this device wins. */
  merge(other: PortfolioDraft): void {
    const own = this.stored();
    this.store({
      name: own.name || other.name,
      headline: own.headline || other.headline,
      github: own.github || other.github,
      entries: { ...other.entries, ...own.entries },
    });
  }

  private store(draft: PortfolioDraft): void {
    this.stored.set(draft);
    try {
      localStorage.setItem(this.key, JSON.stringify(draft));
    } catch {
      // Storage blocked (private mode): it lasts for this visit.
    }
  }

  private read(): PortfolioDraft {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(this.key) ?? 'null');
      if (isPortfolioDraft(stored)) return stored;
    } catch {
      // Damaged or blocked: start again.
    }
    return { name: '', headline: '', github: this.account?.login ?? '', entries: {} };
  }
}
