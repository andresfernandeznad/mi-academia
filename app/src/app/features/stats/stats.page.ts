import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProgressService } from '../../progress/progress.service';
import { DAILY_LIMIT } from '../../review/daily-limit';
import { ReviewService } from '../../review/review.service';
import { statsOf } from '../../stats/stats';

/** Numbers that lead to an action; the rest of the progress is on the roadmap and the skills map. */
@Component({
  selector: 'app-stats-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    section {
      max-width: var(--measure);
      margin-top: 28px;
    }
    h2 {
      margin: 0 0 8px;
      font-size: 1.125rem;
    }
    p {
      margin: 0 0 12px;
    }
    .row {
      grid-template-columns: 1fr auto;
    }
    .bar {
      margin-top: 6px;
    }
  `,
  template: `
    <a class="back" routerLink="/">← Roadmap</a>
    <div class="sheet">
      <h1 class="page-title">Qué reforzar</h1>
      @let data = stats();
      @if (data.modules.length === 0) {
        <section>
          <p>Todavía no hay nada que medir. Responde las preguntas de una lección y vuelve.</p>
          <a class="button primary" routerLink="/">Ir al roadmap</a>
        </section>
      } @else {
        <section>
          <h2>Vuelve a leer</h2>
          @if (data.weakLessons.length > 0) {
            <p>Lecciones con dos o más preguntas que fallaste o dudaste la última vez. Releerlas ayuda más que repetir las preguntas.</p>
            <ul class="rows">
              @for (row of data.weakLessons; track row.lesson.id) {
                <li>
                  <a class="row" [routerLink]="['/m', row.module.id, row.lesson.id]">
                    <span>
                      <span class="title">{{ row.lesson.title }}</span>
                      <span class="sub">{{ row.module.title }}</span>
                    </span>
                    <span class="aside">{{ row.weak }} de {{ row.total }}</span>
                  </a>
                </li>
              }
            </ul>
          } @else {
            <p>Ninguna lección necesita otra lectura. Con el repaso basta.</p>
          }
        </section>
        <section>
          <h2>Lo que ya recuerdas</h2>
          <p>Preguntas que recuerdas desde hace una semana o más. Si un módulo va bajo, no te saltes el repaso.</p>
          <ul class="rows">
            @for (row of data.modules; track row.module.id) {
              <li>
                <a class="row" [routerLink]="['/m', row.module.id]">
                  <span>
                    <span class="title">{{ row.module.title }}</span>
                    <span class="bar" aria-hidden="true"><span class="bar-fill" [style.width.%]="(row.solid / row.answered) * 100"></span></span>
                  </span>
                  <span class="aside">{{ row.solid }} de {{ row.answered }}</span>
                </a>
              </li>
            }
          </ul>
        </section>
        <section>
          <h2>Lo que viene</h2>
          <p>
            Hasta mañana tendrás {{ data.dueTomorrow }} {{ data.dueTomorrow === 1 ? 'pregunta' : 'preguntas' }} por repasar, y
            {{ data.dueThisWeek }} en los próximos siete días.
            @if (data.dueThisWeek > limit * 7) {
              Es más de lo que cabe a {{ limit }} al día: frena las lecciones nuevas esta semana.
            }
          </p>
          @if (reviews.due().length > 0) {
            <a class="button primary" routerLink="/repaso">Repasar ahora</a>
          }
        </section>
      }
    </div>
  `,
})
export class StatsPage {
  private readonly progress = inject(ProgressService);
  protected readonly reviews = inject(ReviewService);
  protected readonly limit = DAILY_LIMIT;
  protected readonly stats = computed(() => statsOf(this.progress.modules(), this.reviews.allCards(), this.reviews.today()));
}
