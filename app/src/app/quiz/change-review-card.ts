import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { ChangeIssue, ReviewChangeQuestion } from '../content/content.model';
import { Grade, reviewChange } from './grading';

/** A whole diff to review: mark every faulty line, or approve it, as in a real pull request. */
@Component({
  selector: 'app-change-review-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './question-card.scss',
  template: `
    @let q = question();
    @let review = result();
    <p class="hint">Marca las líneas con un fallo. Puede haber varios o ninguno.</p>
    <div class="code-lines change">
      @for (line of lines(); track $index; let i = $index) {
        <button
          type="button"
          [attr.aria-label]="'Línea ' + (i + 1) + ': ' + line"
          [attr.aria-pressed]="marked().has(i + 1)"
          [class]="stateOf(i + 1)"
          [class.added]="!review && line.startsWith('+')"
          [class.removed]="line.startsWith('-')"
          [disabled]="!!review"
          (click)="toggle(i + 1)"
        >
          <span class="line-number">{{ i + 1 }}</span><code>{{ line }}</code>
        </button>
      }
    </div>
    @if (!review) {
      <button type="button" class="button primary" (click)="finish()">
        @switch (marked().size) {
          @case (0) {
            Aprobar: no veo fallos
          }
          @case (1) {
            Terminar con 1 línea marcada
          }
          @default {
            Terminar con {{ marked().size }} líneas marcadas
          }
        }
      </button>
    }
    <div role="status" class="feedback">
      @if (review) {
        <p class="verdict" [class.correct]="review.grade === 'correct'" [class.incorrect]="review.grade !== 'correct'">
          @if (q.issues.length === 0 && review.grade === 'correct') {
            ¡Correcto! El cambio estaba bien.
          } @else {
            Encontrados: {{ review.found.length }} de {{ q.issues.length }} · Falsas alarmas: {{ review.falseAlarms.length }}
          }
        </p>
        @for (issue of review.found; track $index) {
          <p class="explanation"><strong>Encontrado, {{ place(issue.lines) }}:</strong> {{ issue.explanation }}</p>
        }
        @for (issue of review.missed; track $index) {
          <p class="explanation"><strong>Se te ha pasado, {{ place(issue.lines) }}:</strong> {{ issue.explanation }}</p>
        }
        @if (review.falseAlarms.length > 0) {
          <p class="explanation"><strong>Falsa alarma, {{ place(review.falseAlarms) }}:</strong> ahí no hay ningún fallo.</p>
        }
        <p class="explanation">{{ q.explanation }}</p>
      }
    </div>
  `,
})
export class ChangeReviewCard {
  readonly question = input.required<ReviewChangeQuestion>();
  readonly graded = output<Grade>();

  protected readonly lines = computed(() => this.question().code.split('\n'));
  // Both start again when a different question is bound.
  protected readonly marked = linkedSignal<ReviewChangeQuestion, ReadonlySet<number>>({
    source: this.question,
    computation: () => new Set(),
  });
  private readonly finished = linkedSignal({ source: this.question, computation: () => false });
  protected readonly result = computed(() =>
    this.finished() ? reviewChange(this.question(), this.marked()) : undefined,
  );

  protected toggle(line: number): void {
    const marked = new Set(this.marked());
    if (!marked.delete(line)) marked.add(line);
    this.marked.set(marked);
  }

  protected finish(): void {
    this.finished.set(true);
    this.graded.emit(this.result()!.grade);
  }

  protected stateOf(line: number): string {
    const review = this.result();
    if (!review) return this.marked().has(line) ? 'is-marked' : '';
    const at = (issue: ChangeIssue) => issue.lines.includes(line);
    if (review.found.some(at)) return 'is-answer';
    if (review.missed.some(at)) return 'is-missed';
    return review.falseAlarms.includes(line) ? 'is-wrong' : '';
  }

  protected place(lines: number[]): string {
    return lines.length === 1 ? `línea ${lines[0]}` : `líneas ${lines.join(', ')}`;
  }
}
