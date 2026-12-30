import { CardState, review } from '../review/leitner';
import { fromRow, toRow } from './review-card-row';

/** What the server returns for a stored card: PostgREST formats timestamptz with an offset. */
const roundTrip = (card: CardState) => {
  const { user_id, ...row } = toRow('user-1', card);
  return fromRow({ ...row, updated_at: row.updated_at.replace('Z', '+00:00') });
};

describe('review card rows', () => {
  const today = '2026-10-30';
  const updatedAt = '2026-10-30T10:00:00.000Z';
  const rated = (box: number): CardState => ({
    ...review({ questionId: 'q1', box, due: today }, 'unsure', 'q1', today),
    updatedAt,
  });

  it('never sends a box the table rejects (it only allows 1 to 5)', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((box) => toRow('user-1', rated(box)).box)).toEqual([1, 2, 3, 4, 5, 5, 5]);
  });

  it('gets every box back from the server', () => {
    for (const box of [1, 2, 3, 4, 5, 6, 7]) {
      expect(roundTrip(rated(box))).toEqual({ ...rated(box), updatedAt: '2026-10-30T10:00:00.000+00:00' });
    }
  });

  it('gets the box back even when the local day of the review is not the UTC one', () => {
    for (const instant of ['2026-10-29T10:30:00.000Z', '2026-10-31T09:30:00.000Z']) {
      expect(roundTrip({ ...rated(6), updatedAt: instant }).box).toBe(6);
      expect(roundTrip({ ...rated(7), updatedAt: instant }).box).toBe(7);
    }
  });

  it('keeps box 5 for cards saved before the longer intervals or before sync existed', () => {
    expect(roundTrip({ questionId: 'q1', box: 5, due: '2026-11-15', updatedAt }).box).toBe(5);
    expect(roundTrip({ questionId: 'q1', box: 5, due: '2026-11-15' }).box).toBe(5);
  });

  it('does not touch lower boxes, whatever their dates', () => {
    expect(fromRow({ question_id: 'q1', box: 3, due: '2026-12-04', updated_at: updatedAt }).box).toBe(3);
  });
});
