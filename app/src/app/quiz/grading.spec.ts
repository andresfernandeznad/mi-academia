import { ChoiceQuestion, ReviewChangeQuestion } from '../content/content.model';
import { grade, reviewChange, shuffle } from './grading';

const quiz: ChoiceQuestion = { id: 'q', type: 'quiz', prompt: '?', options: ['a', 'b', 'c'], answer: 1, explanation: '.' };
const bug: ChoiceQuestion = { id: 'b', type: 'find-the-bug', prompt: '?', code: 'x\ny\nz', answer: 3, explanation: '.' };
const decision: ChoiceQuestion = { id: 'd', type: 'design-decision', prompt: '?', options: ['a', 'b'], answer: 0, explanation: '.' };

describe('grade', () => {
  it('grades a quiz by option index', () => {
    expect(grade(quiz, 1)).toBe('correct');
    expect(grade(quiz, 0)).toBe('incorrect');
  });

  it('grades find-the-bug by 1-based line number', () => {
    expect(grade(bug, 3)).toBe('correct');
    expect(grade(bug, 2)).toBe('incorrect');
  });

  it('never auto-grades a design decision', () => {
    expect(grade(decision, 0)).toBe('self-assessed');
    expect(grade(decision, 1)).toBe('self-assessed');
  });
});

describe('reviewChange', () => {
  const change: ReviewChangeQuestion = {
    id: 'c',
    type: 'review-change',
    prompt: '?',
    code: '+a\n+b\n+c\n d',
    issues: [
      { lines: [1, 2], explanation: 'x' },
      { lines: [3], explanation: 'y' },
    ],
    explanation: '.',
  };

  it('needs every issue, and any of its lines is enough', () => {
    expect(reviewChange(change, new Set([2, 3])).grade).toBe('correct');
    const partial = reviewChange(change, new Set([1]));
    expect(partial.grade).toBe('incorrect');
    expect(partial.found.length).toBe(1);
    expect(partial.missed.map((issue) => issue.explanation)).toEqual(['y']);
  });

  it('counts false alarms as errors', () => {
    const review = reviewChange(change, new Set([4, 1, 3]));
    expect(review.falseAlarms).toEqual([4]);
    expect(review.grade).toBe('incorrect');
  });

  it('accepts a change without issues only if nothing is marked', () => {
    const right = { ...change, issues: [] };
    expect(reviewChange(right, new Set()).grade).toBe('correct');
    expect(reviewChange(right, new Set([1])).grade).toBe('incorrect');
  });
});

describe('shuffle', () => {
  it('returns a permutation without mutating the input', () => {
    const input = [0, 1, 2, 3, 4];

    const result = shuffle(input);

    expect([...result].sort()).toEqual(input);
    expect(input).toEqual([0, 1, 2, 3, 4]);
  });

  it('is deterministic for a given random source', () => {
    const alwaysZero = () => 0;

    // Fisher-Yates with j = 0 at every step rotates the first element to the end.
    expect(shuffle(['a', 'b', 'c'], alwaysZero)).toEqual(['b', 'c', 'a']);
  });
});
