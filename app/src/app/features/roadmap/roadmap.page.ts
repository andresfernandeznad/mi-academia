import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../content/content.service';
import { EvidenceService } from '../../evidence/evidence.service';
import { ProgressService } from '../../progress/progress.service';
import { ProjectStatusService } from '../../project-status/project-status.service';
import { ReviewService } from '../../review/review.service';
import { STUDY_PATHS, StudyPathService } from '../../skills/study-path.service';
import { StudyDaysService } from '../../study-days/study-days.service';
import { StudyPlanService } from '../../today/study-plan.service';
import { TodayCard } from '../../today/today-card';

@Component({
  selector: 'app-roadmap-page',
  imports: [RouterLink, TodayCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './roadmap.page.scss',
  template: `
    @if (content.index.error()) {
      <p class="state">No se pudo cargar el contenido. Comprueba la conexión y recarga la página.</p>
    } @else if (content.index.value(); as index) {
      <div class="sheet">
        <h1 class="page-title">{{ index.title }}</h1>
        <p class="summary meta">{{ totals().modules }} módulos, {{ totals().hours }} horas estimadas</p>

        @if (isNew()) {
          @if (progress.next(); as next) {
            <section class="welcome" aria-labelledby="welcome-title">
              <h2 id="welcome-title">Empieza aquí</h2>
              <p>
                Aprende en lecciones cortas, construye un proyecto en cada módulo y demuéstralo con sus tests. Para las
                lecciones basta el móvil; para los proyectos, el ordenador.
              </p>
              <a class="button primary" [routerLink]="['/m', next.module.id, next.lesson.id]">Empezar la primera lección</a>
              <p class="links">
                <a routerLink="/guia/como-estudiar">Cómo estudiar y preparar el ordenador</a>
                <a routerLink="/plan">Elegir salida y ritmo</a>
              </p>
            </section>
          }
        } @else {
          <app-today-card />
        }

        <div class="study">
          <p class="study-summary meta">
            Racha: {{ studyDays.streak() }} {{ studyDays.streak() === 1 ? 'día' : 'días' }} ·
            {{ studyDays.studiedThisWeek() }} de {{ plan.current().weeklyGoal }} días esta semana
          </p>
          <ol class="week">
            @for (day of studyDays.week(); track day.day; let i = $index) {
              <li
                [class.studied]="day.studied"
                [class.today]="day.isToday"
                [attr.aria-label]="weekDayNames[i] + ': ' + (day.studied ? 'estudiado' : 'sin estudiar')"
              >
                <span aria-hidden="true">{{ weekDayLetters[i] }}</span>
              </li>
            }
          </ol>
          @if (!isNew()) {
            <a class="more" routerLink="/reforzar">Ver qué reforzar →</a>
          }
        </div>

        @if (exercises(); as count) {
          <a class="exercises" routerLink="/ejercicios">
            <span>
              Ejercicios prácticos
              <span class="sub meta">{{ count }} para hacer en el ordenador</span>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        }
        <a class="exercises" routerLink="/competencias">
          <span>
            Mapa de competencias
            <span class="sub meta">Qué puedes demostrar y qué te falta</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>

        <a class="exercises" routerLink="/practica">
          <span>
            Practicar para el trabajo
            <span class="sub meta">Simulacros, portfolio y entrevistas</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        <a class="exercises" routerLink="/plan">
          <span>
            Tu plan
            <span class="sub meta">{{ pathTitle() }}</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        <a class="exercises" routerLink="/guia">
          <span>
            Guía de Mi Academia
            <span class="sub meta">Cómo estudiar, temario y método</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>

        @for (phase of progress.phases(); track phase.id) {
          <section>
            <h2>{{ phase.title }}</h2>
            <ol class="rows">
              @for (module of phase.modules; track module.id) {
                <li>
                  @if (module.available) {
                    @let done = progress.ofModule(module);
                    <a class="row" [routerLink]="['/m', module.id]">
                      <span class="index">{{ codes().get(module.id) }}</span>
                      <span>
                        <span class="title">{{ module.title }}</span>
                        <span class="sub">
                          {{ done.done }} de {{ done.total }} {{ done.total === 1 ? 'lección' : 'lecciones' }}
                        </span>
                        @let proof = evidence.of(module);
                        @if (proof.proof) {
                          <span class="sub">
                            <span class="passed">
                              <span aria-hidden="true">✓</span>
                              {{ proof.challenge?.state === 'demonstrated' ? 'Demostrado' : proof.proof === 'tests' ? 'Superado' : 'Entregado' }}
                            </span>
                            @if (proof.challenge?.state === 'reinforce') {
                              · por reforzar
                            }
                          </span>
                        }
                        <span class="bar" aria-hidden="true">
                          <span class="bar-fill" [style.width.%]="(done.done / done.total) * 100"></span>
                        </span>
                      </span>
                      <span class="aside">{{ module.hours }} h</span>
                    </a>
                  } @else {
                    <div class="row unavailable">
                      <span class="index">{{ codes().get(module.id) }}</span>
                      <span>
                        <span class="title">{{ module.title }}</span>
                        <span class="sub">Próximamente</span>
                      </span>
                      <span class="aside">{{ module.hours }} h</span>
                    </div>
                  }
                </li>
              }
            </ol>
          </section>
        }
      </div>
    } @else {
      <p class="state">Cargando el roadmap…</p>
    }
  `,
})
export class RoadmapPage {
  protected readonly content = inject(ContentService);
  protected readonly progress = inject(ProgressService);
  protected readonly studyDays = inject(StudyDaysService);
  protected readonly evidence = inject(EvidenceService);
  private readonly projects = inject(ProjectStatusService);
  protected readonly plan = inject(StudyPlanService);
  private readonly reviews = inject(ReviewService);
  private readonly path = inject(StudyPathService);

  protected readonly pathTitle = computed(() => STUDY_PATHS.find((path) => path.id === this.path.current())?.title);
  /** Without any answer there is no progress to plan with: they need to know how this works. */
  protected readonly isNew = computed(() => this.reviews.allCards().length === 0);
  /** From the whole roadmap, so that a module keeps its number in every path. */
  protected readonly codes = computed(() => {
    const phases = this.content.index.value()?.phases ?? [];
    return new Map(phases.flatMap((phase, p) => phase.modules.map((module, m) => [module.id, `${p}.${m + 1}`])));
  });

  protected readonly weekDayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  // "X" is the usual abbreviation for miércoles in Spanish calendars, so it is not confused with martes.
  protected readonly weekDayLetters = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  protected readonly totals = computed(() => {
    const modules = this.progress.modules();
    return { modules: modules.length, hours: modules.reduce((sum, module) => sum + module.hours, 0) };
  });

  protected readonly exercises = computed(
    () => this.content.index.value()?.phases.flatMap((phase) => phase.modules.filter((m) => m.project)).length ?? 0,
  );

  constructor() {
    effect(() => {
      // hasValue() first: reading value() throws when the content could not be loaded.
      if (!this.content.index.hasValue()) return;
      const modules = this.content.index.value().phases.flatMap((phase) => phase.modules);
      const projects = modules.flatMap((module) => module.project?.tests ?? []);
      untracked(() => this.projects.check(projects));
    });
  }
}
