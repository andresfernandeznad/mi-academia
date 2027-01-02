import { addDays } from '../review/leitner';

/** What the learner publishes when no test can grade it. They compare it with the objectives themselves. */
export interface Delivery {
  /** Public link to the work. */
  url: string;
  /** Local day, "YYYY-MM-DD". */
  on: string;
  /** Objectives that were not met. */
  missing: number;
}

/** `waiting`: too soon. `ready`: to do. `reinforce`: tried without meeting every objective. */
export interface Challenge {
  state: 'waiting' | 'ready' | 'demonstrated' | 'reinforce';
  /** Day from which it is worth trying (again). */
  on: string;
  /** Whether today is that day or later. */
  due: boolean;
}

/** Long enough for what was only memorized to be gone. */
export const CHALLENGE_DAYS = 30;

/** Undefined until the module is passed: without having learnt it there is nothing to check. */
export function challengeOf(passedOn: string | undefined, last: Delivery | undefined, today: string): Challenge | undefined {
  if (!passedOn) return undefined;
  if (last?.missing === 0) return { state: 'demonstrated', on: last.on, due: false };
  const on = addDays(last?.on ?? passedOn, CHALLENGE_DAYS);
  const due = today >= on;
  return { state: last ? 'reinforce' : due ? 'ready' : 'waiting', on, due };
}

export function isDelivery(value: unknown): value is Delivery {
  const { url, on, missing } = (value ?? {}) as Partial<Delivery>;
  return (
    typeof url === 'string' &&
    isPublicUrl(url) &&
    typeof on === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(on) &&
    Number.isInteger(missing) &&
    missing! >= 0
  );
}

/** It ends up in a link, so nothing but https. */
export function isPublicUrl(text: string): boolean {
  return URL.canParse(text) && new URL(text).protocol === 'https:';
}
