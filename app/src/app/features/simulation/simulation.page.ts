import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Simulation } from '../../content/content.model';
import { QuestionAnswer, QuestionCard } from '../../quiz/question-card';
import { StudyDaysService } from '../../study-days/study-days.service';

/** A case of real work. Each step appears after answering the one before, as news do in a real outage. */
@Component({
  selector: 'app-simulation-page',
  imports: [RouterLink, QuestionCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './simulation.page.scss',
  template: `
    <a class="back" routerLink="/practica">← Practicar</a>
    @if (simulations.error()) {
      <p class="state">No se pudo cargar el simulacro. Comprueba la conexión y recarga la página.</p>
    } @else if (simulations.isLoading()) {
      <p class="state">Cargando el simulacro…</p>
    } @else if (simulation(); as simulation) {
      <div class="sheet">
        <h1 class="page-title">{{ simulation.title }}</h1>
        <p class="intro">
          Unos {{ simulation.minutes }} minutos, sin lecciones ni asistentes. Hazlo de una vez: lo que escribes no se guarda y no
          cuenta como prueba en tu mapa.
        </p>
        <!-- Trusted HTML rendered from our own content at build time; Angular still sanitizes it. -->
        <div class="prose" [innerHTML]="simulation.situation"></div>
        <ol>
          @for (step of visible(); track step.question.id; let i = $index) {
            <li>
              <h2>Paso {{ i + 1 }} de {{ simulation.steps.length }}</h2>
              @if (step.intro) {
                <div class="prose" [innerHTML]="step.intro"></div>
              }
              @for (exhibit of step.exhibits; track exhibit.title) {
                <figure>
                  <figcaption>{{ exhibit.title }}</figcaption>
                  <pre tabindex="0"><code>{{ exhibit.text }}</code></pre>
                </figure>
              }
              <app-question-card [question]="step.question" (answered)="record($event)" />
            </li>
          }
        </ol>
        @if (finished()) {
          <section role="status">
            <h2>Qué decidía este caso</h2>
            <div class="prose" [innerHTML]="simulation.debrief"></div>
            @if (toReview().length > 0) {
              <p>Revisa {{ toReview().length === 1 ? 'el paso' : 'los pasos' }} {{ toReview().join(', ') }}: ahí te faltó algo o elegiste otra opción. Vuelve a estas lecciones y repite el caso dentro de unas semanas.</p>
            } @else {
              <p>Has coincidido con la comparación en todos los pasos. Si quieres volver a la base, son estas lecciones.</p>
            }
            <ul class="rows">
              @for (lesson of simulation.lessons; track lesson.lesson) {
                <li>
                  <a class="row" [routerLink]="['/m', lesson.module, lesson.lesson]">
                    <span class="title">{{ lesson.title }}</span>
                    <span class="aside" aria-hidden="true">→</span>
                  </a>
                </li>
              }
            </ul>
          </section>
        }
      </div>
    } @else {
      <p class="state">Ese simulacro no existe.</p>
    }
  `,
})
export class SimulationPage {
  /** Bound from the :simulationId route param. */
  readonly simulationId = input.required<string>();

  private readonly studyDays = inject(StudyDaysService);
  protected readonly simulations = httpResource<Simulation[]>(() => 'content/simulacros.json');
  protected readonly simulation = computed(() =>
    this.simulations.hasValue() ? this.simulations.value().find(({ id }) => id === this.simulationId()) : undefined,
  );

  /** In order, one for each step that is done. */
  private readonly answers = linkedSignal<unknown, QuestionAnswer[]>({ source: this.simulation, computation: () => [] });
  protected readonly visible = computed(() => this.simulation()?.steps.slice(0, this.answers().length + 1) ?? []);
  protected readonly finished = computed(() => this.answers().length === this.simulation()?.steps.length);
  protected readonly toReview = computed(() => this.answers().flatMap((answer, i) => (answer.full ? [] : [i + 1])));

  protected record(answer: QuestionAnswer): void {
    this.answers.update((answers) => [...answers, answer]);
    void this.studyDays.markToday();
  }
}
