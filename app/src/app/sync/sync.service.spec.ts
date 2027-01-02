import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActiveAccount } from '../account/active-account';
import { CardState } from '../review/leitner';
import { InMemoryReviewRepository, ReviewRepository } from '../review/review.repository';
import { ReviewService } from '../review/review.service';
import { NOW, TODAY } from '../review/today';
import { InMemoryStudyDaysRepository, StudyDaysRepository } from '../study-days/study-days.repository';
import { StudyDaysService } from '../study-days/study-days.service';
import { RemoteStudyDaysStore } from './remote-study-days-store';
import { AccountUser, AuthService } from './auth.service';
import { RemoteReviewStore } from './remote-review-store';
import { SYNC_DELAY_MS, SyncService } from './sync.service';

class FakeRemote extends RemoteReviewStore {
  rows = new Map<string, CardState>();
  failNext = false;
  uploads: CardState[][] = [];

  async fetchAll(): Promise<CardState[]> {
    if (this.failNext) {
      this.failNext = false;
      throw new Error('network down');
    }
    return [...this.rows.values()];
  }

  async deleteAll(): Promise<void> {
    this.rows.clear();
  }

  async upsert(_userId: string, cards: CardState[]): Promise<void> {
    this.uploads.push(cards);
    for (const card of cards) this.rows.set(card.questionId, card);
  }
}

class FakeRemoteDays extends RemoteStudyDaysStore {
  days = new Set<string>();

  async fetchAll(): Promise<string[]> {
    return [...this.days];
  }

  async deleteAll(): Promise<void> {
    this.days.clear();
  }

  async insert(_userId: string, days: string[]): Promise<void> {
    for (const day of days) this.days.add(day);
  }
}

const me: AccountUser = { id: 'u1', key: 'github:1', login: 'andres', avatarUrl: null };
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('SyncService', () => {
  let remote: FakeRemote;
  let remoteDays: FakeRemoteDays;
  let user: ReturnType<typeof signal<AccountUser | null>>;
  let repository: InMemoryReviewRepository;

  const create = async (localCards: CardState[] = [], localDays: string[] = []) => {
    remote = new FakeRemote();
    remoteDays = new FakeRemoteDays();
    user = signal<AccountUser | null>(null);
    repository = new InMemoryReviewRepository(localCards);
    TestBed.configureTestingModule({
      providers: [
        { provide: ReviewRepository, useValue: repository },
        { provide: StudyDaysRepository, useValue: new InMemoryStudyDaysRepository(localDays) },
        { provide: RemoteReviewStore, useValue: remote },
        { provide: RemoteStudyDaysStore, useValue: remoteDays },
        { provide: ActiveAccount, useValue: { current: { key: me.key, login: me.login } } },
        { provide: AuthService, useValue: { configured: signal(true), user } },
        { provide: TODAY, useValue: () => '2026-10-30' },
        { provide: NOW, useValue: () => '2026-10-30T12:00:00.000Z' },
        { provide: SYNC_DELAY_MS, useValue: 0 },
      ],
    });
    const sync = TestBed.inject(SyncService);
    await TestBed.inject(ReviewService).ready;
    await TestBed.inject(StudyDaysService).ready;
    TestBed.tick();
    return sync;
  };

  const signIn = async () => {
    user.set(me);
    TestBed.tick();
    await settle();
  };

  afterEach(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => true });
  });

  it('stays idle while signed out', async () => {
    const sync = await create([{ questionId: 'q1', box: 1, due: '2026-10-31', updatedAt: '2026-10-30T10:00:00Z' }]);
    await settle();

    expect(sync.status()).toBe('signed-out');
    expect(remote.uploads).toEqual([]);
  });

  it('merges both ways when the learner signs in', async () => {
    const sync = await create([{ questionId: 'mine', box: 2, due: '2026-11-01', updatedAt: '2026-10-30T10:00:00Z' }]);
    const theirs = { questionId: 'theirs', box: 3, due: '2026-11-03', updatedAt: '2026-10-29T10:00:00Z' };
    remote.rows.set('theirs', theirs);

    await signIn();

    expect(sync.status()).toBe('synced');
    expect([...remote.rows.keys()].sort()).toEqual(['mine', 'theirs']);
    expect(TestBed.inject(ReviewService).allCards()).toContainEqual(theirs);
    expect(await repository.load()).toContainEqual(theirs);
    expect(sync.lastSyncedAt()).toBe('2026-10-30T12:00:00.000Z');
  });

  it('never mixes the progress on screen with another account', async () => {
    const sync = await create([{ questionId: 'mine', box: 2, due: '2026-11-01', updatedAt: '2026-10-30T10:00:00Z' }]);
    remote.rows.set('theirs', { questionId: 'theirs', box: 3, due: '2026-11-03', updatedAt: '2026-10-29T10:00:00Z' });

    user.set({ id: 'u2', key: 'github:2', login: 'otra', avatarUrl: null });
    TestBed.tick();
    await sync.syncNow();
    await settle();

    expect(remote.uploads).toEqual([]);
    expect((await repository.load()).map((c) => c.questionId)).toEqual(['mine']);
  });

  it('keeps an answer given while the server copy was downloading', async () => {
    await create([{ questionId: 'q1', box: 1, due: '2026-10-30', updatedAt: '2026-10-01T10:00:00Z' }]);
    const stale = { questionId: 'q1', box: 1, due: '2026-10-30', updatedAt: '2026-10-15T10:00:00Z' };
    let answered = false;
    remote.fetchAll = async () => {
      if (!answered) await TestBed.inject(ReviewService).rate('q1', 'easy');
      answered = true;
      return [stale];
    };

    await signIn();

    expect(await repository.load()).toMatchObject([{ box: 2 }]);
  });

  it('uploads an answer given after signing in', async () => {
    await create();
    await signIn();

    await TestBed.inject(ReviewService).recordFirstAnswer('q9', 'correct');
    TestBed.tick();
    await settle();

    expect(remote.rows.get('q9')).toMatchObject({ box: 2, updatedAt: '2026-10-30T12:00:00.000Z' });
  });

  it('merges study days both ways when the learner signs in', async () => {
    await create([], ['2026-10-29']);
    remoteDays.days.add('2026-10-28');

    await signIn();

    expect([...remoteDays.days].sort()).toEqual(['2026-10-28', '2026-10-29']);
    expect(TestBed.inject(StudyDaysService).allDays().sort()).toEqual(['2026-10-28', '2026-10-29']);
  });

  it('uploads a study day marked after signing in', async () => {
    await create([], ['2026-10-29']);
    await signIn();

    await TestBed.inject(StudyDaysService).markToday();
    TestBed.tick();
    await settle();

    expect(remoteDays.days.has('2026-10-30')).toBe(true);
  });

  it('does not upload again what it just downloaded', async () => {
    await create();
    remote.rows.set('theirs', { questionId: 'theirs', box: 3, due: '2026-11-03', updatedAt: '2026-10-29T10:00:00Z' });

    await signIn();

    expect(remote.uploads.flat()).toEqual([]);
  });

  it('reports an error and keeps local progress when the server fails', async () => {
    const local = { questionId: 'q1', box: 2, due: '2026-11-01', updatedAt: '2026-10-30T10:00:00Z' };
    const sync = await create([local]);
    remote.failNext = true;

    await signIn();

    expect(sync.status()).toBe('error');
    expect(await repository.load()).toEqual([local]);

    await sync.syncNow();
    expect(sync.status()).toBe('synced');
    expect(remote.rows.get('q1')).toEqual(local);
  });

  it('waits for the connection instead of failing while offline', async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false });
    const sync = await create();

    await signIn();

    expect(sync.status()).toBe('offline');
  });
});
