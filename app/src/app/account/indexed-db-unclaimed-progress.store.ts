import type { CardState } from '../review/leitner';
import { STORES, committed, openDatabase, settle } from '../storage/indexed-db';
import { databaseName } from './active-account';
// Type-only import: the UnclaimedProgressStore default factory imports this file, so a runtime import back would be circular.
import type { UnclaimedProgress, UnclaimedProgressStore } from './unclaimed-progress.store';

const CARDS = STORES.reviewCards.name;
const DAYS = STORES.studyDays.name;

export class IndexedDbUnclaimedProgressStore implements UnclaimedProgressStore {
  private readonly db: Promise<IDBDatabase>;

  constructor(factory: IDBFactory = globalThis.indexedDB) {
    this.db = openDatabase(factory, databaseName(null));
  }

  async load(): Promise<UnclaimedProgress> {
    const tx = (await this.db).transaction([CARDS, DAYS], 'readonly');
    const [cards, days] = await Promise.all([
      settle(tx.objectStore(CARDS).getAll() as IDBRequest<CardState[]>),
      settle(tx.objectStore(DAYS).getAll() as IDBRequest<{ day: string }[]>),
    ]);
    return { cards, days: days.map((record) => record.day) };
  }

  async remove({ cards, days }: UnclaimedProgress): Promise<void> {
    const tx = (await this.db).transaction([CARDS, DAYS], 'readwrite');
    const store = tx.objectStore(CARDS);
    for (const card of cards) {
      const request = store.get(card.questionId) as IDBRequest<CardState | undefined>;
      request.onsuccess = () => {
        const stored = request.result;
        const unchanged = stored?.updatedAt === card.updatedAt && stored?.box === card.box && stored?.due === card.due;
        if (unchanged) store.delete(card.questionId);
      };
    }
    for (const day of days) tx.objectStore(DAYS).delete(day);
    await committed(tx);
  }
}
