import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NOW, TODAY } from '../../review/today';
import { STUDY_PATHS, StudyPathService } from '../../skills/study-path.service';
import { reminderCalendar } from '../../today/reminder';
import { MINUTES, StudyPlanService } from '../../today/study-plan.service';

/** What the learner decides about their studies: where to, how much and when. */
@Component({
  selector: 'app-plan-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './plan.page.scss',
  template: `
    <a class="back" routerLink="/">← Roadmap</a>
    <div class="sheet">
      <h1 class="page-title">Tu plan</h1>
      <p class="intro">Cámbialo cuando quieras: no pierdes nada de tu progreso.</p>

      <fieldset>
        <legend>¿Qué quieres llegar a ser?</legend>
        @for (option of paths; track option.id) {
          <label>
            <input type="radio" name="path" [value]="option.id" [checked]="path.current() === option.id" (change)="path.choose(option.id)" />
            {{ option.title }}
          </label>
        }
        <p class="note">Las salidas se añaden al tronco común de full stack. El roadmap enseña solo lo que toca.</p>
      </fieldset>

      <div class="field">
        <label for="goal">Días de estudio por semana</label>
        <select id="goal" (change)="plan.change({ weeklyGoal: +goal.value })" #goal>
          @for (days of [1, 2, 3, 4, 5, 6, 7]; track days) {
            <option [value]="days" [selected]="plan.current().weeklyGoal === days">{{ days }}</option>
          }
        </select>
      </div>

      <div class="field">
        <label for="minutes">Minutos en un día normal</label>
        <select id="minutes" (change)="plan.change({ minutes: +time.value })" #time>
          @for (option of minutes; track option) {
            <option [value]="option" [selected]="plan.current().minutes === option">{{ option }}</option>
          }
        </select>
      </div>

      <section>
        <h2>Recordatorio</h2>
        <p>
          Descarga un evento que se repite y ábrelo con el calendario del móvil: te avisa a esa hora y enlaza al repaso. Si
          cambias los días o la hora, borra el anterior.
        </p>
        <div class="field">
          <label for="hour">Hora</label>
          <input id="hour" type="time" value="20:30" required #hour />
        </div>
        <button type="button" class="button" (click)="download(hour.value)">Descargar recordatorio</button>
      </section>
    </div>
  `,
})
export class PlanPage {
  private readonly document = inject(DOCUMENT);
  private readonly today = inject(TODAY);
  private readonly now = inject(NOW);
  protected readonly path = inject(StudyPathService);
  protected readonly plan = inject(StudyPlanService);
  protected readonly paths = STUDY_PATHS;
  protected readonly minutes = MINUTES;

  protected download(time: string): void {
    if (!time) return;
    const calendar = reminderCalendar({
      days: this.plan.current().weeklyGoal,
      time,
      today: this.today(),
      now: this.now(),
      url: new URL('repaso', this.document.baseURI).href,
    });
    const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = 'repaso-mi-academia.ics';
    link.click();
    // Safari starts the download after the click returns.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}
