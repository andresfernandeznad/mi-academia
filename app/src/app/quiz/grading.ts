import { ChangeIssue, ChoiceQuestion, ReviewChangeQuestion } from '../content/content.model';

/** Design decisions have no single right answer, so the learner grades them in the review. */
export type Grade = 'correct' | 'incorrect' | 'self-assessed';

/** `full`: everything right, also in the types that the learner grades. It is what the diagnosis asks for. */
export interface Result {
  grade: Grade;
  full: boolean;
}

/**
 * @param choice option index for quiz and design-decision; 1-based line number for find-the-bug.
 */
export function grade(question: ChoiceQuestion, choice: number): Grade {
  if (question.type === 'design-decision') {
    return 'self-assessed';
  }
  return choice === question.answer ? 'correct' : 'incorrect';
}

export interface ChangeReview {
  found: ChangeIssue[];
  missed: ChangeIssue[];
  /** Marked lines that are right. */
  falseAlarms: number[];
  grade: Grade;
}

/** Correct only with every issue found and no false alarm: approving everything must not pay off. */
export function reviewChange(question: ReviewChangeQuestion, marked: ReadonlySet<number>): ChangeReview {
  const isFound = (issue: ChangeIssue) => issue.lines.some((line) => marked.has(line));
  const found = question.issues.filter(isFound);
  const missed = question.issues.filter((issue) => !isFound(issue));
  const faulty = new Set(question.issues.flatMap((issue) => issue.lines));
  const falseAlarms = [...marked].filter((line) => !faulty.has(line)).sort((a, b) => a - b);
  return { found, missed, falseAlarms, grade: missed.length + falseAlarms.length === 0 ? 'correct' : 'incorrect' };
}

/** Fisher-Yates shuffle. Content authors tend to put the right answer first; this hides that pattern. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
