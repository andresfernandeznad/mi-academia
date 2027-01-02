import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OutsideTask } from '../content/content.model';

/** Tells the learner to leave the app: what to open, what to do there and what it teaches. */
@Component({
  selector: 'app-outside-note',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './outside-note.scss',
  template: `
    <aside aria-labelledby="outside-title">
      <h2 id="outside-title">Ahora, fuera de la app</h2>
      <dl>
        <dt>Qué abrir</dt>
        <dd>{{ task().open }}</dd>
        <dt>Cómo hacerlo</dt>
        <dd>{{ task().how }}</dd>
        <dt>Qué aprendes</dt>
        <dd>{{ task().learn }}</dd>
      </dl>
      @if (task().project) {
        <a class="button" [routerLink]="['/m', moduleId(), 'proyecto']">Abrir la guía del ejercicio →</a>
      }
      @if (task().workshop) {
        <a class="button" [routerLink]="['/m', moduleId(), 'taller']">Abrir la guía del taller →</a>
      }
    </aside>
  `,
})
export class OutsideNote {
  readonly moduleId = input.required<string>();
  readonly task = input.required<OutsideTask>();
}
