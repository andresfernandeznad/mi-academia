import { Injectable, inject } from '@angular/core';
import { ObjectiveSummary, ProjectSummary } from '../content/content.model';
import { doneObjectives } from '../project-status/project-feedback';
import { ProjectFeedbackService } from '../project-status/project-feedback.service';
import { ProjectStatusService } from '../project-status/project-status.service';
import { ObjectivesService } from './objectives.service';

export interface ExerciseProgress {
  done: ReadonlySet<string>;
  total: number;
  /** First objective that is not done, in the order of the brief. */
  next?: ObjectiveSummary;
}

/** Joins what GitHub checks and what the learner ticks. Reads signals, so templates stay up to date. */
@Injectable({ providedIn: 'root' })
export class ExerciseProgressService {
  private readonly objectives = inject(ObjectivesService);
  private readonly status = inject(ProjectStatusService);
  private readonly feedback = inject(ProjectFeedbackService);

  of(moduleId: string, project: ProjectSummary): ExerciseProgress {
    const { tests } = project;
    const done = doneObjectives(
      project,
      this.objectives.ticked(moduleId),
      !!tests && this.status.of(tests) === 'passed',
      tests && this.feedback.of(tests),
    );
    return { done, total: project.objectives.length, next: project.objectives.find((o) => !done.has(o.id)) };
  }
}
