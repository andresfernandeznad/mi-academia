import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EvidenceService } from '../evidence/evidence.service';
import { ExerciseKind, ModuleSummary } from '../content/content.model';
import { exerciseKey, exerciseOf } from '../exercises/exercise-key';
import { ExerciseProgressService } from '../exercises/exercise-progress.service';
import { ProgressService } from '../progress/progress.service';
import { ReviewService } from '../review/review.service';
import { PendingExercise, Step, planToday, spentToday } from './plan';
import { MINUTES, StudyPlanService } from './study-plan.service';

/** What to do today, in the minutes that the learner has. Only the first step is a filled button. */
@Component({
  selector: 'app-today-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './today-card.scss',
  template: `
    <section aria-labelledby="today-title">
      <h2 id="today-title">Hoy</h2>
      <fieldset>
        <legend class="visually-hidden">Minutos para hoy</legend>
        @for (option of minutes; track option) {
          <label [class.chosen]="plan.current().minutes === option">
            <input
              class="visually-hidden"
              type="radio"
              name="minutes"
              [checked]="plan.current().minutes === option"
              (change)="plan.change({ minutes: option })"
            />
            {{ option }} min
          </label>
        }
      </fieldset>
      @if (steps().length > 0) {
        <ol>
          @for (step of steps(); track $index) {
            <li>
              <a [class]="$first ? 'button primary step' : 'step'" [routerLink]="link(step)">
                <span class="label">{{ label(step) }} · unos {{ round(step.minutes) }} min</span>
                <span class="title">{{ title(step) }}</span>
              </a>
            </li>
          }
        </ol>
      } @else if (spent() > 0) {
        <p class="done"><span class="passed"><span aria-hidden="true">✓</span> Plan de hoy cumplido.</span></p>
        @if (progress.next(); as next) {
          <a class="button" [routerLink]="['/m', next.module.id, next.lesson.id]">Seguir con «{{ next.lesson.title }}»</a>
        }
      } @else {
        <p class="done">No te queda nada pendiente. El repaso volverá cuando toque.</p>
      }
    </section>
  `,
})
export class TodayCard {
  private readonly reviews = inject(ReviewService);
  private readonly evidence = inject(EvidenceService);
  private readonly exercises = inject(ExerciseProgressService);
  protected readonly progress = inject(ProgressService);
  protected readonly plan = inject(StudyPlanService);
  protected readonly minutes = MINUTES;

  protected readonly spent = computed(() => spentToday(this.progress.modules(), this.progress.answeredToday()));
  protected readonly steps = computed(() =>
    planToday({
      minutes: this.plan.current().minutes,
      spent: this.spent(),
      due: Math.min(this.reviews.due().length, this.reviews.leftToday()),
      modules: this.progress.modules(),
      isLessonDone: (lesson) => this.progress.isCompleted(lesson),
      challengeDue: (module) => !!this.evidence.of(module).challenge?.due,
      // Delivered: what the learner did not tick after that is no longer pending.
      pendingExercises: (module) => [
        ...(this.evidence.of(module).proof ? [] : this.pending(module, 'proyecto')),
        ...this.pending(module, 'taller'),
      ],
    }),
  );

  private pending(module: ModuleSummary, kind: ExerciseKind): PendingExercise[] {
    const exercise = exerciseOf(module, kind);
    const next = exercise && this.exercises.of(exerciseKey(module.id, kind), exercise).next;
    return next ? [{ kind, objective: next.title, after: exercise.after }] : [];
  }

  protected link(step: Step): string[] {
    if (step.kind === 'review') return ['/repaso'];
    if (step.kind === 'lesson') return ['/m', step.module.id, step.lesson.id];
    return ['/m', step.module.id, step.kind === 'challenge' ? 'reto' : step.exercise];
  }

  protected label(step: Step): string {
    if (step.kind === 'project' && step.exercise === 'taller') return 'Taller, en el ordenador';
    return { review: 'Repaso', lesson: 'Lección', challenge: 'Reto sin ayuda, en el ordenador', project: 'Proyecto, en el ordenador' }[
      step.kind
    ];
  }

  protected title(step: Step): string {
    if (step.kind === 'review') return step.count === 1 ? '1 pregunta' : `${step.count} preguntas`;
    if (step.kind === 'challenge') return step.module.challenge!.title;
    return step.kind === 'lesson' ? step.lesson.title : step.objective;
  }

  protected round(minutes: number): number {
    return Math.max(1, Math.round(minutes));
  }
}
