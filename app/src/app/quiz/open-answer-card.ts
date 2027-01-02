import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { OpenAnswerQuestion } from '../content/content.model';
import { Result } from './grading';

/**
 * Write first, then compare. The text is not stored or sent anywhere: what matters is having to
 * recall it. Meeting no criterion counts as a wrong answer; the rest is graded by the learner.
 */
@Component({
  selector: 'app-open-answer-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './question-card.scss',
  template: `
    @let q = question();
    @if (q.code) {
      <pre tabindex="0"><code>{{ q.code }}</code></pre>
    }
    <label class="field">
      Tu respuesta
      <textarea
        rows="5"
        [value]="text()"
        [readOnly]="step() !== 'writing'"
        (input)="text.set($any($event.target).value)"
      ></textarea>
    </label>
    @if (step() === 'writing') {
      <div class="actions">
        <button type="button" class="button primary" [disabled]="!text().trim()" (click)="step.set('comparing')">
          Comparar con la respuesta modelo
        </button>
        <button type="button" class="button" (click)="step.set('comparing')">No lo sé</button>
      </div>
      <p class="hint">Escríbela con tus palabras antes de mirar. No se guarda.</p>
    } @else {
      <div class="feedback" role="status">
        <p class="verdict">Respuesta modelo</p>
        <p class="explanation">{{ q.answer }}</p>
        <p class="explanation">{{ q.explanation }}</p>
      </div>
      <fieldset [disabled]="step() === 'done'">
        <legend>¿Qué decía tu respuesta?</legend>
        @for (criterion of q.criteria; track $index) {
          <label class="criterion">
            <input type="checkbox" [checked]="met().has($index)" (change)="toggle($index)" />
            {{ criterion }}
          </label>
        }
      </fieldset>
      @if (step() === 'comparing') {
        <button type="button" class="button primary" (click)="finish()">Terminar</button>
      } @else {
        <p class="verdict" role="status">{{ met().size }} de {{ q.criteria.length }} criterios</p>
      }
    }
  `,
})
export class OpenAnswerCard {
  readonly question = input.required<OpenAnswerQuestion>();
  readonly graded = output<Result>();

  // All three start again when a different question is bound.
  protected readonly text = linkedSignal({ source: this.question, computation: () => '' });
  protected readonly step = linkedSignal<OpenAnswerQuestion, 'writing' | 'comparing' | 'done'>({
    source: this.question,
    computation: () => 'writing',
  });
  protected readonly met = linkedSignal<OpenAnswerQuestion, ReadonlySet<number>>({
    source: this.question,
    computation: () => new Set(),
  });

  protected toggle(index: number): void {
    const met = new Set(this.met());
    if (!met.delete(index)) met.add(index);
    this.met.set(met);
  }

  protected finish(): void {
    this.step.set('done');
    const met = this.met().size;
    this.graded.emit({
      grade: met === 0 ? 'incorrect' : 'self-assessed',
      full: met === this.question().criteria.length,
    });
  }
}
