import { CardState, supersedes } from '../review/leitner';

export interface MergeResult {
  /** Local cards the server lacks or has an older version of. */
  toUpload: CardState[];
  /** Server cards this device lacks or has an older version of. */
  toStore: CardState[];
}

/**
 * Last write wins, per card. Good enough for one learner on a few devices: the only conflict is
 * answering the same question on two devices while offline, and the later answer is the one to keep.
 */
export function mergeCards(local: readonly CardState[], remote: readonly CardState[]): MergeResult {
  const localById = new Map(local.map((card) => [card.questionId, card]));
  const remoteById = new Map(remote.map((card) => [card.questionId, card]));

  return {
    toUpload: local.filter((card) => supersedes(card, remoteById.get(card.questionId))),
    toStore: remote.filter((card) => supersedes(card, localById.get(card.questionId))),
  };
}
