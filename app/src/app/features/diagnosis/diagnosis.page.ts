import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../content/content.service';
import { ProgressService } from '../../progress/progress.service';
import { QuestionAnswer, QuestionCard } from '../../quiz/question-card';
import { ReviewService } from '../../review/review.service';
import { StudyDaysService } from '../../study-days/study-days.service';

/**
 * The questions of a module before reading it. A right answer creates its card, so a lesson with all
 * of them right is done. A wrong one creates nothing and skips the rest of its lesson, still to read.
 */
@Component({
  selector: 'app-diagnosis-page',
  imports: [RouterLink, QuestionCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './diagnosis.page.scss',
  template: `
    <a class="back" [routerLink]="['/m', moduleId()]">← {{ module()?.title ?? 'Módulo' }}</a>
    <div class="sheet">
      <h1 class="page-title">Diagnóstico</h1>
      @if (questions.error() || content.index.error()) {
        <p class="state">No se pudieron cargar las preguntas. Comprueba la conexión y vuelve a entrar.</p>
      } @else if (!known() || questions.isLoading() || content.index.isLoading()) {
        <p class="state">Cargando las preguntas…</p>
      } @else if (!module()) {
        <p class="state">Ese módulo no existe.</p>
      } @else if (current(); as question) {
        <p class="intro">
          Responde sin leer las lecciones. Si aciertas todas las de una lección, queda hecha. Si fallas una, pasas a la
          siguiente lección y esa queda pendiente. Puedes dejarlo cuando quieras.
        </p>
        <p class="meta context">
          <span>Quedan {{ lessonsLeft() }} {{ lessonsLeft() === 1 ? 'lección' : 'lecciones' }}</span>
          <span>«{{ question.lessonTitle }}»</span>
        </p>
        <app-question-card [question]="question" (answered)="record($event)" />
        @if (answer(); as answer) {
          @if (!answer.full) {
            <p class="meta" role="status">Esta lección queda pendiente.</p>
          }
          <button type="button" class="button primary" (click)="advance(answer.full)">Siguiente</button>
        } @else {
          <button type="button" class="button" (click)="advance(false)">No lo sé, pasar a otra lección</button>
        }
      } @else if (module(); as module) {
        @let done = progress.ofModule(module);
        <p class="result" role="status">Tienes hechas {{ done.done }} de {{ done.total }} lecciones.</p>
        @if (pending(); as lesson) {
          <p>El repaso te volverá a preguntar lo que has acertado. Sigue por la primera lección que te falta.</p>
          <a class="button primary" [routerLink]="['/m', module.id, lesson.id]">{{ lesson.title }}</a>
        } @else if (module.project) {
          <p>Las lecciones ya las sabes. El módulo se supera con su proyecto.</p>
          <a class="button primary" [routerLink]="['/m', module.id, 'proyecto']">Ir al proyecto</a>
        } @else {
          <a class="button primary" routerLink="/">Ir al roadmap</a>
        }
      }
    </div>
  `,
})
export class DiagnosisPage {
  /** Bound from the :moduleId route param. */
  readonly moduleId = input.required<string>();

  private readonly reviews = inject(ReviewService);
  private readonly studyDays = inject(StudyDaysService);
  protected readonly content = inject(ContentService);
  protected readonly progress = inject(ProgressService);
  protected readonly questions = this.content.reviewQuestions();
  protected readonly module = this.content.module(this.moduleId);

  /** Questions with a card on arrival. Not the live list: the current one must stay to show its explanation. */
  protected readonly known = signal<ReadonlySet<string> | undefined>(undefined);
  private readonly right = signal<ReadonlySet<string>>(new Set());
  private readonly missedLessons = signal<ReadonlySet<string>>(new Set());

  private readonly queue = computed(() =>
    (this.questions.hasValue() ? this.questions.value() : []).filter(
      (question) =>
        question.moduleId === this.moduleId() &&
        !this.known()?.has(question.id) &&
        !this.right().has(question.id) &&
        !this.missedLessons().has(question.lessonId),
    ),
  );
  protected readonly current = computed(() => this.queue().at(0));
  protected readonly lessonsLeft = computed(() => new Set(this.queue().map((question) => question.lessonId)).size);
  protected readonly pending = computed(() =>
    this.module()?.lessons.find((lesson) => !this.progress.isCompleted(lesson)),
  );
  protected readonly answer = linkedSignal<unknown, QuestionAnswer | undefined>({
    source: this.current,
    computation: () => undefined,
  });

  constructor() {
    void this.reviews.ready.then(() => this.known.set(new Set(this.reviews.allCards().map((card) => card.questionId))));
  }

  protected async record(answer: QuestionAnswer): Promise<void> {
    this.answer.set(answer);
    await Promise.all([
      answer.full && this.reviews.recordFirstAnswer(answer.questionId, answer.grade),
      this.studyDays.markToday(),
    ]);
  }

  protected advance(isRight: boolean): void {
    const question = this.current();
    if (!question) return;
    const [done, id] = isRight ? [this.right, question.id] : [this.missedLessons, question.lessonId];
    done.update((ids) => new Set(ids).add(id));
  }
}
