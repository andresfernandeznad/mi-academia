import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { ChoiceQuestion, Question } from '../content/content.model';
import { ReportLink } from '../report/report-link';
import { ChangeReviewCard } from './change-review-card';
import { Result, grade, shuffle } from './grading';
import { OpenAnswerCard } from './open-answer-card';

export interface QuestionAnswer extends Result {
  questionId: string;
}

interface Choice {
  /** Option index, or 1-based line number for find-the-bug. */
  value: number;
  label: string;
}

@Component({
  selector: 'app-question-card',
  imports: [ChangeReviewCard, OpenAnswerCard, ReportLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './question-card.scss',
  template: `
    @let q = question();
    <p class="prompt">{{ q.prompt }}</p>

    @if (q.type === 'open-answer') {
      <app-open-answer-card [question]="q" (graded)="emit($event)" />
    } @else if (q.type === 'review-change') {
      <app-change-review-card [question]="q" (graded)="emit({ grade: $event, full: $event === 'correct' })" />
    } @else {
      @if (q.type === 'find-the-bug') {
        <div class="code-lines">
          @for (line of choices(); track line.value) {
            <button
              type="button"
              [attr.aria-label]="'Línea ' + line.value"
              [class]="stateOf(line.value)"
              [disabled]="isAnswered()"
              (click)="choose(line.value)"
            >
              <span class="line-number">{{ line.value }}</span><code>{{ line.label }}</code>
            </button>
          }
        </div>
      } @else {
        @if (q.code) {
          <pre><code>{{ q.code }}</code></pre>
        }
        <div class="options">
          @for (option of choices(); track option.value) {
            <button type="button" [class]="stateOf(option.value)" [disabled]="isAnswered()" (click)="choose(option.value)">
              {{ option.label }}
            </button>
          }
        </div>
      }

      <div role="status" class="feedback">
        @switch (result()) {
          @case ('correct') {
            <p class="verdict correct">¡Correcto!</p>
          }
          @case ('incorrect') {
            <p class="verdict incorrect">
              Incorrecto.
              @if (q.type === 'find-the-bug') {
                El fallo está en la línea {{ q.answer }}.
              }
            </p>
          }
          @case ('self-assessed') {
            <p class="verdict">Respuesta recomendada: {{ recommended() }}</p>
          }
        }
        @if (isAnswered()) {
          <p class="explanation">{{ q.explanation }}</p>
        }
      </div>
    }
    @if (finished()) {
      <app-report-link kind="la pregunta" [id]="q.id" />
    }
  `,
})
export class QuestionCard {
  readonly question = input.required<Question>();
  readonly answered = output<QuestionAnswer>();

  /** The questions that this card grades itself; the other types have their own. */
  private readonly choiceQuestion = computed<ChoiceQuestion | undefined>(() => {
    const q = this.question();
    return q.type === 'open-answer' || q.type === 'review-change' ? undefined : q;
  });

  /** Resets automatically when a different question is bound. */
  private readonly chosen = linkedSignal<Question, number | undefined>({
    source: this.question,
    computation: () => undefined,
  });

  protected readonly isAnswered = computed(() => this.chosen() !== undefined);
  protected readonly result = computed(() => {
    const chosen = this.chosen();
    const q = this.choiceQuestion();
    return chosen === undefined || !q ? undefined : grade(q, chosen);
  });

  protected readonly choices = computed<Choice[]>(() => {
    const q = this.choiceQuestion();
    if (!q) return [];
    if (q.type === 'find-the-bug') {
      return q.code.split('\n').map((label, i) => ({ value: i + 1, label }));
    }
    return shuffle(q.options.map((label, value) => ({ value, label })));
  });

  protected readonly recommended = computed(() => {
    const q = this.choiceQuestion();
    return !q || q.type === 'find-the-bug' ? undefined : q.options[q.answer];
  });

  /** Whatever its type: some cards grade themselves. */
  protected readonly finished = linkedSignal({ source: this.question, computation: () => false });

  protected emit(result: Result): void {
    this.finished.set(true);
    this.answered.emit({ questionId: this.question().id, ...result });
  }

  protected choose(value: number): void {
    const q = this.choiceQuestion();
    if (!q || this.isAnswered()) return;
    this.chosen.set(value);
    this.emit({ grade: grade(q, value), full: value === q.answer });
  }

  protected stateOf(value: number): string {
    const q = this.choiceQuestion();
    if (!q || !this.isAnswered()) return '';
    if (value === q.answer) return 'is-answer';
    if (value !== this.chosen()) return '';
    return q.type === 'design-decision' ? 'is-chosen' : 'is-wrong';
  }
}
