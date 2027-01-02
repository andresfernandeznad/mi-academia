import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActiveAccount, RELOAD } from '../account/active-account';
import { OBJECTIVES_STORAGE_KEY, ObjectivesService } from '../exercises/objectives.service';
import { CardState } from '../review/leitner';
import { InMemoryReviewRepository, ReviewRepository } from '../review/review.repository';
import { ReviewService } from '../review/review.service';
import { InMemoryStudyDaysRepository, StudyDaysRepository } from '../study-days/study-days.repository';
import { StudyDaysService } from '../study-days/study-days.service';
import { AccountUser, AuthService } from '../sync/auth.service';
import { RemoteReviewStore } from '../sync/remote-review-store';
import { RemoteStudyDaysStore } from '../sync/remote-study-days-store';
import { SyncService } from '../sync/sync.service';
import { parseBackup } from './backup';
import { BackupService } from './backup.service';

const card: CardState = { questionId: 'q1', box: 7, due: '2027-03-01', updatedAt: '2026-12-01T10:00:00.000Z' };
const me: AccountUser = { id: 'u1', key: 'github:1', login: 'ana', avatarUrl: null };

describe('BackupService', () => {
  let calls: string[];
  let cards: InMemoryReviewRepository;
  let days: InMemoryStudyDaysRepository;

  const create = (options: { user?: AccountUser | null; account?: boolean; stored?: CardState[]; remoteFails?: boolean } = {}) => {
    TestBed.resetTestingModule();
    calls = [];
    cards = new InMemoryReviewRepository(options.stored ?? []);
    days = new InMemoryStudyDaysRepository(options.stored ? ['2026-12-01'] : []);
    const remote = (name: string) => ({
      deleteAll: async (id: string) => {
        if (options.remoteFails) throw new Error('denied');
        calls.push(`${name}:${id}`);
      },
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: ReviewRepository, useValue: cards },
        { provide: StudyDaysRepository, useValue: days },
        { provide: RemoteReviewStore, useValue: remote('cards') },
        { provide: RemoteStudyDaysStore, useValue: remote('days') },
        { provide: ActiveAccount, useValue: { current: options.account ? { key: me.key, login: me.login } : null } },
        { provide: AuthService, useValue: { configured: signal(true), user: signal(options.user ?? null) } },
        { provide: SyncService, useValue: { pause: async () => calls.push('pause'), resume: () => calls.push('resume') } },
        { provide: RELOAD, useValue: () => calls.push('reload') },
      ],
    });
    return TestBed.inject(BackupService);
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('recovers everything in a clean browser', async () => {
    const source = create({ stored: [card] });
    TestBed.inject(ObjectivesService).set('curso-0-java', 'publicalo', true);
    const file = JSON.stringify(await source.export());
    localStorage.clear();

    const target = create();
    expect(await target.import(file)).toEqual({ cards: 1, days: 1 });
    expect(TestBed.inject(ReviewService).allCards()).toEqual([card]);
    expect(TestBed.inject(StudyDaysService).allDays()).toEqual(['2026-12-01']);
    expect([...TestBed.inject(ObjectivesService).ticked('curso-0-java')]).toEqual(['publicalo']);
  });

  it('keeps the newest card when importing over existing progress', async () => {
    const source = create({ stored: [card] });
    const file = JSON.stringify(await source.export());
    const newer = { ...card, box: 1, updatedAt: '2026-12-20T10:00:00.000Z' };

    const target = create({ stored: [newer] });
    await target.import(file);
    expect(TestBed.inject(ReviewService).allCards()).toEqual([newer]);
  });

  it('rejects a file with anything invalid, and changes nothing', async () => {
    const file = JSON.stringify(await create({ stored: [card] }).export());
    for (const bad of ['no', '{}', file.replace('"box":7', '"box":9'), file.replace('2027-03-01', 'ayer'), file.replace('"version":1', '"version":2')]) {
      expect(parseBackup(bad)).toBeUndefined();
    }
  });

  it('deletes the cloud copy, then this device, then reloads', async () => {
    const service = create({ stored: [card], user: me, account: true });
    localStorage.setItem(`${OBJECTIVES_STORAGE_KEY}:github:1`, '{}');
    localStorage.setItem(`${OBJECTIVES_STORAGE_KEY}:github:2`, '{}');
    await service.deleteEverything();

    expect(calls).toEqual(['pause', 'cards:u1', 'days:u1', 'reload']);
    expect(await cards.load()).toEqual([]);
    expect(await days.load()).toEqual([]);
    expect(Object.keys(localStorage)).toEqual([`${OBJECTIVES_STORAGE_KEY}:github:2`]);
  });

  it('deletes nothing here when the cloud copy cannot be deleted', async () => {
    const service = create({ stored: [card], user: me, account: true, remoteFails: true });
    await expect(service.deleteEverything()).rejects.toThrow();

    expect(calls).toEqual(['pause', 'resume']);
    expect(await cards.load()).toEqual([card]);
  });

  it('asks to sign in first when the session has ended', async () => {
    const service = create({ stored: [card], account: true });
    await expect(service.deleteEverything()).rejects.toThrow();
    expect(await cards.load()).toEqual([card]);
  });
});
