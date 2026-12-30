import { TestBed } from '@angular/core/testing';
import { ActiveAccount } from '../account/active-account';
import { AuthService } from './auth.service';
import { SupabaseClientProvider } from './supabase-client';

type Handler = (event: string, session: unknown) => void;

const session = (userId: string, githubId: string) => ({
  user: {
    id: userId,
    user_metadata: { user_name: 'ana', avatar_url: null },
    identities: [
      { provider: 'email', id: 'x', identity_data: { sub: 'x' } },
      { provider: 'github', id: githubId, identity_data: { provider_id: githubId, sub: githubId } },
    ],
  },
});

describe('AuthService', () => {
  let emit: Handler;
  let switches: (string | null)[];
  let signOut: () => Promise<{ error: unknown }>;

  const start = async () => {
    switches = [];
    const auth = {
      onAuthStateChange: (handler: Handler) => (emit = handler),
      signOut: () => signOut(),
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: SupabaseClientProvider, useValue: { configured: true, get: async () => ({ auth }) } },
        {
          provide: ActiveAccount,
          useValue: { current: null, switchTo: (a: { key: string } | null) => switches.push(a?.key ?? null) },
        },
      ],
    });
    const service = TestBed.inject(AuthService);
    await vi.waitFor(() => expect(emit).toBeDefined());
    return service;
  };

  it('switches to the account that signs in', async () => {
    const service = await start();
    emit('SIGNED_IN', session('uuid-1', '123'));

    expect(service.user()).toMatchObject({ id: 'uuid-1', key: 'github:123', login: 'ana' });
    expect(switches).toEqual(['github:123']);
  });

  it('recognizes the same GitHub account when the Supabase project changes', async () => {
    const service = await start();
    emit('SIGNED_IN', session('uuid-old-project', '123'));
    const before = service.user()!.key;
    emit('SIGNED_IN', session('uuid-new-project', '123'));

    expect(service.user()!.key).toBe(before);
  });

  it('keeps the account when the session is missing, for example offline', async () => {
    await start();
    emit('INITIAL_SESSION', null);

    expect(switches).toEqual([]);
  });

  it('leaves the account on an explicit sign out', async () => {
    const service = await start();
    signOut = async () => {
      emit('SIGNED_OUT', null);
      return { error: null };
    };
    await service.signOut();

    expect(switches).toEqual([null]);
  });

  it('says so when the session could not be closed, instead of pretending', async () => {
    const service = await start();
    signOut = async () => ({ error: new Error('offline') });
    await service.signOut();

    expect(switches).toEqual([]);
    expect(service.error()).toContain('No se pudo salir');
  });
});
