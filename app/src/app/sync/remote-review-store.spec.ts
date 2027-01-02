import { TestBed } from '@angular/core/testing';
import { SupabaseReviewStore } from './remote-review-store';
import { SupabaseClientProvider } from './supabase-client';

/** A review_cards table that, like the Supabase API, returns at most 1,000 rows per request. */
function fakeClient(total: number) {
  const rows = Array.from({ length: total }, (_, i) => ({
    question_id: `q-${String(i).padStart(5, '0')}`,
    box: 1,
    due: '2027-01-03',
    updated_at: '2027-01-02T10:00:00Z',
  }));
  const requests: [number, number][] = [];
  const query = {
    select: () => query,
    eq: () => query,
    order: () => query,
    range: (from: number, to: number) => {
      requests.push([from, to]);
      return Promise.resolve({ data: rows.slice(from, Math.min(to + 1, from + 1000)), error: null });
    },
  };
  return { client: { from: () => query }, requests };
}

describe('SupabaseReviewStore', () => {
  it.each([0, 999, 1000, 2300])('downloads every card when there are %i', async (total) => {
    const { client } = fakeClient(total);
    TestBed.configureTestingModule({ providers: [{ provide: SupabaseClientProvider, useValue: { get: async () => client } }] });

    const cards = await TestBed.inject(SupabaseReviewStore).fetchAll('user');

    expect(new Set(cards.map((card) => card.questionId)).size).toBe(total);
  });
});
