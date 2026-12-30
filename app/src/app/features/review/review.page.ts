import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../content/content.service';
import { Grade } from '../../quiz/grading';
import { QuestionCard } from '../../quiz/question-card';
import { Rating } from '../../review/leitner';
import { ReviewService } from '../../review/review.service';
import { StudyDaysService } from '../../study-days/study-days.service';

interface RatingOption {
  rating: Rating;
  label: string;
}

/** A wrong auto-graded answer can only be "failed"; being honest with yourself is the point of the review. */
const RATINGS: Record<Grade, RatingOption[]> = {
  correct: [
    { rating: 'easy', label: 'Fácil' },
    { rating: 'unsure', label: 'Dudoso' },
  ],
  incorrect: [{ rating: 'failed', label: 'Siguiente' }],
  'self-assessed': [
    { rating: 'easy', label: 'Fácil' },
    { rating: 'unsure', label: 'Dudoso' },
    { rating: 'failed', label: 'Fallado' },
  ],
};

@Component({
  selector: 'app-review-page',
  imports: [RouterLink, QuestionCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './review.page.scss',
  template: `
    <div class="sheet">
      <h1 class="page-title">Repaso de hoy</h1>
      @if (questions.error()) {
        <p class="state">No se pudieron cargar las preguntas. Comprueba la conexión y vuelve a entrar.</p>
      } @else if (questions.isLoading()) {
        <p class="state">Cargando las preguntas…</p>
      } @else if (current(); as question) {
        <p class="meta context">
          <span class="remaining">Quedan {{ today().length }}</span>
          <span>De «{{ question.lessonTitle }}»</span>
        </p>
        <app-question-card [question]="question" (answered)="grade.set($event.grade)" />
        @if (grade(); as g) {
          <div class="rating">
            @if (g !== 'incorrect') {
              <p class="meta">¿Cómo te ha resultado?</p>
            }
            @for (option of ratings[g]; track option.rating) {
              <button type="button" class="button" [class.primary]="g === 'incorrect'" (click)="rate(question.id, option.rating)">
                {{ option.label }}
              </button>
            }
          </div>
        }
      } @else if (pending().length; as rest) {
        <p class="state">
          Has completado el repaso de hoy.
          {{ rest === 1 ? 'Queda 1 pregunta, que te saldrá' : 'Quedan ' + rest + ' preguntas, que te saldrán' }} en los próximos días.
        </p>
        <div class="done">
          <a class="button primary" routerLink="/">Ir al roadmap</a>
          <button type="button" class="button" (click)="more()">Repasar más</button>
        </div>
      } @else {
        <p class="state">No tienes preguntas pendientes para hoy. Las que respondas en las lecciones volverán aquí cuando toque repasarlas.</p>
        <a class="button" routerLink="/">Ir al roadmap</a>
      }
    </div>
  `,
})
export class ReviewPage {
  private readonly reviews = inject(ReviewService);
  private readonly studyDays = inject(StudyDaysService);
  protected readonly questions = inject(ContentService).reviewQuestions();
  protected readonly ratings = RATINGS;

  private readonly byId = computed(
    () => new Map((this.questions.value() ?? []).map((question) => [question.id, question])),
  );

  /** Due cards whose question still exists in the content (an id may disappear after an edit). */
  protected readonly pending = computed(() => this.reviews.due().filter((card) => this.byId().has(card.questionId)));
  /** What fits in today's limit, weakest cards first. The rest stays due for the next days. */
  protected readonly today = computed(() => this.pending().slice(0, this.reviews.leftToday()));
  protected readonly current = computed(() => {
    const [first] = this.today();
    return first && this.byId().get(first.questionId);
  });

  /** Grade of the answer to the current question; resets when the next question shows up. */
  protected readonly grade = linkedSignal<unknown, Grade | undefined>({
    source: this.current,
    computation: () => undefined,
  });

  constructor() {
    this.reviews.refreshToday();
  }

  protected more(): void {
    this.reviews.reviewMoreToday();
  }

  protected async rate(questionId: string, rating: Rating): Promise<void> {
    await Promise.all([this.reviews.rate(questionId, rating), this.studyDays.markToday()]);
  }
}

