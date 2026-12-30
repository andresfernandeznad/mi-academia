import { DestroyRef, Injectable, InjectionToken, inject } from '@angular/core';

export interface Account {
  /** Stable identity of the learner, e.g. "github:123". Not the Supabase user id: see AuthService. */
  key: string;
  login: string;
}

export const ACTIVE_ACCOUNT_STORAGE_KEY = 'mi-academia:account';

export const RELOAD = new InjectionToken<() => void>('RELOAD', {
  providedIn: 'root',
  factory: () => () => location.reload(),
});

/** Progress saved without account; also everything saved before accounts were separated. */
const ANONYMOUS_DB = 'mi-academia';

/** One IndexedDB database per account. The original one is never renamed or migrated, so an upgrade cannot lose it. */
export function databaseName(account: Account | null): string {
  return account ? `${ANONYMOUS_DB}:${account.key}` : ANONYMOUS_DB;
}

/**
 * Whose progress this page shows. It is remembered on the device, apart from the session, because
 * an expired session cannot be renewed offline and the learner must still see their own progress.
 *
 * It never changes while the page lives: switching reloads the app. That way no service, pending
 * write or running sync of one account can ever reach the next one.
 */
@Injectable({ providedIn: 'root' })
export class ActiveAccount {
  private readonly reload = inject(RELOAD);

  readonly current: Account | null = readStored();

  constructor() {
    // Fires only for changes made in other tabs. A null key means that all storage was cleared.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== ACTIVE_ACCOUNT_STORAGE_KEY) return;
      if (readStored()?.key !== this.current?.key) this.reload();
    };
    addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => removeEventListener('storage', onStorage));
  }

  switchTo(account: Account | null): void {
    if (account?.key === this.current?.key) return;
    try {
      if (account) {
        localStorage.setItem(ACTIVE_ACCOUNT_STORAGE_KEY, JSON.stringify({ key: account.key, login: account.login }));
      } else {
        localStorage.removeItem(ACTIVE_ACCOUNT_STORAGE_KEY);
      }
    } catch {
      // Storage blocked: reloading would loop forever. SyncService refuses to sync a mismatched account.
      return;
    }
    this.reload();
  }
}

function readStored(): Account | null {
  try {
    const stored = JSON.parse(localStorage.getItem(ACTIVE_ACCOUNT_STORAGE_KEY) ?? 'null') as Partial<Account> | null;
    return typeof stored?.key === 'string' && typeof stored.login === 'string'
      ? { key: stored.key, login: stored.login }
      : null;
  } catch {
    return null;
  }
}
