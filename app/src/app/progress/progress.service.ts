import { Injectable, computed, inject } from '@angular/core';
import { ContentService } from '../content/content.service';
import { LessonSummary, ModuleSummary } from '../content/content.model';
import { localDate } from '../review/leitner';
import { ReviewService } from '../review/review.service';
import { isInPath } from '../skills/skills';
import { StudyPathService } from '../skills/study-path.service';
import { Progress, isLessonCompleted, moduleProgress, nextLesson } from './progress';

/** Lesson progress as signals, derived from the review cards (see progress.ts). */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly content = inject(ContentService);
  private readonly review = inject(ReviewService);

  private readonly studyPath = inject(StudyPathService);

  readonly answered = computed(() => new Set(this.review.allCards().map((card) => card.questionId)));
  /** Questions whose card changed today, in a lesson or in a review. */
  readonly answeredToday = computed(() => {
    const today = this.review.today();
    const cards = this.review.allCards().filter((c) => c.updatedAt && localDate(new Date(c.updatedAt)) === today);
    return new Set(cards.map((card) => card.questionId));
  });

  /** The roadmap of the learner: phases and modules of the path they chose. */
  readonly phases = computed(() => {
    if (!this.content.index.hasValue()) return [];
    const path = this.studyPath.current();
    return this.content.index
      .value()
      .phases.map((phase) => ({ ...phase, modules: phase.modules.filter((module) => isInPath(module, path)) }))
      .filter((phase) => phase.modules.length > 0);
  });
  readonly modules = computed(() => this.phases().flatMap((phase) => phase.modules));

  /** Where "continue" leads; undefined while the index loads or once everything is completed. */
  readonly next = computed(() => nextLesson(this.modules(), this.answered()));

  isCompleted(lesson: LessonSummary): boolean {
    return isLessonCompleted(lesson, this.answered());
  }

  ofModule(module: ModuleSummary): Progress {
    return moduleProgress(module, this.answered());
  }
}
