import { IDBFactory } from 'fake-indexeddb';
import { IndexedDbReviewRepository } from '../review/indexed-db-review.repository';
import { IndexedDbStudyDaysRepository } from '../study-days/indexed-db-study-days.repository';
import { IndexedDbUnclaimedProgressStore } from './indexed-db-unclaimed-progress.store';

const q1 = { questionId: 'q1', box: 2, due: '2026-11-01', updatedAt: '2026-10-30T10:00:00Z' };
const q2 = { questionId: 'q2', box: 1, due: '2026-11-01' };

describe('IndexedDbUnclaimedProgressStore', () => {
  let factory: IDBFactory;
  beforeEach(() => (factory = new IDBFactory()));

  it('reads what the app saved before accounts were separated', async () => {
    await new IndexedDbReviewRepository(factory).save(q1);
    await new IndexedDbStudyDaysRepository(factory).add(['2026-10-30']);

    expect(await new IndexedDbUnclaimedProgressStore(factory).load()).toEqual({ cards: [q1], days: ['2026-10-30'] });
  });

  it('does not see the progress of an account', async () => {
    await new IndexedDbReviewRepository(factory, 'mi-academia:github:1').save(q1);

    expect(await new IndexedDbUnclaimedProgressStore(factory).load()).toEqual({ cards: [], days: [] });
  });

  it('removes only what was claimed, not an answer saved meanwhile', async () => {
    const reviews = new IndexedDbReviewRepository(factory);
    const store = new IndexedDbUnclaimedProgressStore(factory);
    await reviews.save(q1);
    await reviews.save(q2);
    await new IndexedDbStudyDaysRepository(factory).add(['2026-10-30']);
    const claimed = await store.load();
    const newer = { ...q1, box: 3, updatedAt: '2026-10-31T10:00:00Z' };
    await reviews.save(newer);

    await store.remove(claimed);

    expect(await store.load()).toEqual({ cards: [newer], days: [] });
  });
});
