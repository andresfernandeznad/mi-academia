import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import type { User } from '@supabase/supabase-js';
import { Account, ActiveAccount } from '../account/active-account';
import { SupabaseClientProvider } from './supabase-client';

export interface AccountUser extends Account {
  /** Supabase user id: owns the rows on the server. */
  id: string;
  avatarUrl: string | null;
}

/** GitHub login through Supabase Auth. Without Supabase configured, everything stays signed out. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseClientProvider);
  private readonly account = inject(ActiveAccount);
  private readonly document = inject(DOCUMENT);

  readonly configured = signal(this.supabase.configured);
  readonly user = signal<AccountUser | null>(null);
  readonly error = signal<string | null>(null);
  /** Whether the session has been closed since the last sign out started. */
  private sessionClosed = false;

  constructor() {
    void this.init();
  }

  async signIn(): Promise<void> {
    const client = await this.supabase.get();
    if (!client) return;
    this.error.set(null);
    const { error } = await client.auth.signInWithOAuth({
      provider: 'github',
      // Back to the app's root under its base href (GitHub Pages serves it from /mi-academia/).
      options: { redirectTo: this.document.baseURI },
    });
    if (error) this.error.set('No se pudo abrir el login de GitHub. Comprueba la conexión e inténtalo de nuevo.');
  }

  async signOut(): Promise<void> {
    const client = await this.supabase.get();
    this.error.set(null);
    this.sessionClosed = false;
    // Only this device: closing every session would sign the learner out of their other devices too.
    const result = await client?.auth.signOut({ scope: 'local' });
    // An expired session cannot be closed offline: it would come back with the connection. Telling the
    // server can also fail after the session is already gone from this device, and that is a sign out.
    if (result?.error && !this.sessionClosed) {
      this.error.set('No se pudo salir. Comprueba la conexión e inténtalo de nuevo.');
      return;
    }
    this.account.switchTo(null);
  }

  private async init(): Promise<void> {
    const client = await this.supabase.get();
    if (!client) return;
    // Also fires INITIAL_SESSION on start, including right after the OAuth redirect lands.
    client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') this.sessionClosed = true;
      const user = session ? toAccountUser(session.user) : null;
      this.user.set(user);
      // Without session the account stays: it may just be offline. Only signOut() leaves it.
      if (user) this.account.switchTo(user);
    });
  }
}

function toAccountUser(user: User): AccountUser {
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    key: accountKey(user),
    login: String(meta['user_name'] ?? meta['preferred_username'] ?? user.email ?? 'GitHub'),
    avatarUrl: typeof meta['avatar_url'] === 'string' ? meta['avatar_url'] : null,
  };
}

/**
 * The GitHub id rather than the Supabase one: Supabase gives the same person a new id in each
 * project, so moving the app to another project would leave their local progress behind.
 */
function accountKey(user: User): string {
  const github = user.identities?.find((identity) => identity.provider === 'github');
  const githubId = github?.identity_data?.['provider_id'] ?? github?.identity_data?.['sub'];
  return githubId ? `github:${githubId}` : `supabase:${user.id}`;
}
