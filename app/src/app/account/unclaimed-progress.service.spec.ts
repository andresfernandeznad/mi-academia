import { TestBed } from '@angular/core/testing';
import { CardState } from '../review/leitner';
import { InMemoryReviewRepository, ReviewRepository } from '../review/review.repository';
import { ReviewService } from '../review/review.service';
import { InMemoryStudyDaysRepository, StudyDaysRepository } from '../study-days/study-days.repository';
import { ActiveAccount } from './active-account';
import { UnclaimedProgressService } from './unclaimed-progress.service';
import { InMemoryUnclaimedProgressStore, UnclaimedProgressStore } from './unclaimed-progress.store';

const card = (questionId: string, box: number, updatedAt?: string): CardState => ({
  questionId,
  box,
  due: '2026-11-01',
  ...(updatedAt ? { updatedAt } : {}),
});

describe('UnclaimedProgressService', () => {
  let repository: InMemoryReviewRepository;
  let days: InMemoryStudyDaysRepository;
  let store: InMemoryUnclaimedProgressStore;

  const start = async (options: { key?: string | null; own?: CardState[]; cards?: CardState[]; days?: string[] } = {}) => {
    const { key = 'github:1', own = [] } = options;
    repository = new InMemoryReviewRepository(own);
    days = new InMemoryStudyDaysRepository();
    store = new InMemoryUnclaimedProgressStore({
      cards: options.cards ?? [card('q1', 3, '2026-10-30T10:00:00Z'), card('q2', 1)],
      days: options.days ?? ['2026-10-29', '2026-10-30'],
    });
    return reopen(key);
  };

  const reopen = async (key: string | null) => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: ReviewRepository, useValue: repository },
        { provide: StudyDaysRepository, useValue: days },
        { provide: UnclaimedProgressStore, useValue: store },
        { provide: ActiveAccount, useValue: { current: key ? { key, login: 'x' } : null } },
      ],
    });
    const service = TestBed.inject(UnclaimedProgressService);
    await service.ready;
    return service;
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('offers the progress saved without account, and changes nothing until it is confirmed', async () => {
    const service = await start();

    expect(service.found()).toEqual({ cards: 2, days: 2 });
    expect(service.asking()).toBe(true);
    expect(await repository.load()).toEqual([]);
  });

  it('offers nothing without account or without progress', async () => {
    expect((await start({ key: null })).found()).toBeNull();
    expect((await start({ cards: [], days: [] })).found()).toBeNull();
  });

  it('moves everything to the account when confirmed and asks for a sync', async () => {
    const service = await start();
    const before = TestBed.inject(ReviewService).localChanges();

    await service.claim();

    expect((await repository.load()).map((c) => c.questionId)).toEqual(['q1', 'q2']);
    expect((await days.load()).sort()).toEqual(['2026-10-29', '2026-10-30']);
    expect(await store.load()).toEqual({ cards: [], days: [] });
    expect(service.found()).toBeNull();
    expect(TestBed.inject(ReviewService).localChanges()).toBeGreaterThan(before);
  });

  it('keeps the most recent version when the account already has a card', async () => {
    const newer = card('q1', 4, '2026-10-31T10:00:00Z');
    const service = await start({ own: [newer, card('q3', 1, '2026-10-01T10:00:00Z')], cards: [card('q1', 2, '2026-10-30T10:00:00Z'), card('q3', 2, '2026-10-02T10:00:00Z')] });

    await service.claim();

    expect(await repository.load()).toEqual([newer, card('q3', 2, '2026-10-02T10:00:00Z')]);
  });

  it('deletes nothing when saving fails, and a retry recovers everything', async () => {
    const service = await start();
    const save = repository.save.bind(repository);
    repository.save = () => Promise.reject(new Error('quota'));

    await service.claim();
    expect(service.failed()).toBe(true);
    expect((await store.load()).cards).toHaveLength(2);

    repository.save = save;
    await service.claim();
    expect(service.failed()).toBe(false);
    expect(await repository.load()).toHaveLength(2);
    expect((await store.load()).cards).toEqual([]);
  });

  it('does not ask the same account again after it declines, but still asks the next one', async () => {
    const service = await start();
    service.decline();
    expect(service.asking()).toBe(false);

    const again = await reopen('github:1');
    expect(again.asking()).toBe(false);
    expect(again.found()).toEqual({ cards: 2, days: 2 });
    expect((await reopen('github:2')).asking()).toBe(true);
  });
});
