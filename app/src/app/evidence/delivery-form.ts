import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { ExerciseKind } from '../content/content.model';
import { exerciseKey } from '../exercises/exercise-key';
import { TODAY } from '../review/today';
import { StudyDaysService } from '../study-days/study-days.service';
import { DeliveriesService } from './deliveries.service';
import { isPublicUrl } from './evidence';

/** Closes an exercise that no test can grade: a public link plus the objectives that the learner ticked. */
@Component({
  selector: 'app-delivery-form',
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './delivery-form.scss',
  template: `
    <section aria-labelledby="delivery-title">
      <h2 id="delivery-title">{{ isChallenge() ? 'Cierra el reto' : 'Entrega' }}</h2>
      @if (delivery(); as last) {
        <p role="status">
          Entregado el {{ last.on | date: 'd/M/y' }}: <a [href]="last.url">ver tu trabajo</a>.
          @if (last.missing === 0) {
            Según tu valoración, cumple todos los objetivos.
          } @else {
            Te {{ last.missing === 1 ? 'faltó 1 objetivo' : 'faltaron ' + last.missing + ' objetivos' }}: queda por reforzar.
          }
        </p>
      }
      @if (!delivery() || editing()) {
        <p>
          Aquí no hay corrección automática. Marca solo los objetivos que puedas enseñar y pega el enlace público a tu trabajo.
          Contará como «valorado por ti».
        </p>
        <form novalidate (submit)="deliver($event, link.value.trim())">
          <label for="delivery-url">Enlace público</label>
          <input #link id="delivery-url" type="url" autocomplete="off" placeholder="https://github.com/…" [value]="delivery()?.url ?? ''" />
          <button type="submit" class="button">
            {{ missing() > 0 && isChallenge() ? 'Cerrar con objetivos sin cumplir' : 'Entregar' }}
          </button>
          @if (problem(); as problem) {
            <p class="error" role="alert">{{ problem }}</p>
          }
        </form>
      } @else {
        <button type="button" class="button" (click)="editing.set(true)">{{ isChallenge() ? 'Repetir el reto' : 'Cambiar la entrega' }}</button>
      }
    </section>
  `,
})
export class DeliveryForm {
  readonly moduleId = input.required<string>();
  readonly kind = input.required<ExerciseKind>();
  /** Objectives that are not ticked. */
  readonly missing = input.required<number>();

  private readonly deliveries = inject(DeliveriesService);
  private readonly studyDays = inject(StudyDaysService);
  private readonly today = inject(TODAY);
  private readonly key = computed(() => exerciseKey(this.moduleId(), this.kind()));
  protected readonly isChallenge = computed(() => this.kind() === 'reto');
  protected readonly delivery = computed(() => this.deliveries.of(this.key()));
  protected readonly editing = signal(false);
  protected readonly problem = signal('');

  protected deliver(event: Event, url: string): void {
    event.preventDefault();
    const missing = this.missing();
    if (!isPublicUrl(url)) return this.problem.set('Pega una dirección completa, que empiece por https://.');
    // A challenge measures what is left after a month, so closing it with misses is a result too.
    if (missing > 0 && !this.isChallenge()) {
      return this.problem.set(`Antes de entregar, ${missing === 1 ? 'te falta 1 objetivo' : `te faltan ${missing} objetivos`}.`);
    }
    this.deliveries.save(this.key(), { url, on: this.today(), missing });
    this.problem.set('');
    this.editing.set(false);
    void this.studyDays.markToday();
  }
}
