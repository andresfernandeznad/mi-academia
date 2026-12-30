import { CardState, INTERVALS, daysBetween, localDate } from '../review/leitner';

export interface ReviewCardRow {
  user_id: string;
  question_id: string;
  box: number;
  due: string;
  updated_at: string;
}

/**
 * The review_cards table only accepts boxes 1 to 5, and installed apps that have not updated yet do
 * not know any other. Longer boxes are stored as 5 and recognised by their interval: `due` is 35 or
 * 90 days after the review, against 16 for a real box 5. So no information is lost and neither the
 * shared database nor older versions have to change.
 */
const MAX_STORED_BOX = 5;

export function toRow(userId: string, card: CardState): ReviewCardRow {
  return {
    user_id: userId,
    question_id: card.questionId,
    box: Math.min(card.box, MAX_STORED_BOX),
    due: card.due,
    updated_at: card.updatedAt ?? new Date(0).toISOString(),
  };
}

export function fromRow(row: Omit<ReviewCardRow, 'user_id'>): CardState {
  return { questionId: row.question_id, box: boxOf(row), due: row.due, updatedAt: row.updated_at };
}

function boxOf({ box, due, updated_at }: Omit<ReviewCardRow, 'user_id'>): number {
  if (box < MAX_STORED_BOX) return box;
  const interval = daysBetween(localDate(new Date(updated_at)), due);
  // One day of margin: the review may have happened in another time zone, on another calendar day.
  const index = INTERVALS.findIndex((days, i) => i >= MAX_STORED_BOX && Math.abs(days - interval) <= 1);
  return index === -1 ? box : index + 1;
}
