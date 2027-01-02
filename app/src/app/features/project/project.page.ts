import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ExerciseKind, ProjectRef, WayKind } from '../../content/content.model';
import { AskAi } from '../../ask/ask-ai';
import { ContentService } from '../../content/content.service';
import { DeliveryForm } from '../../evidence/delivery-form';
import { exerciseKey, exerciseOf } from '../../exercises/exercise-key';
import { ExerciseProgressService } from '../../exercises/exercise-progress.service';
import { ObjectivesService } from '../../exercises/objectives.service';
import { ProjectFeedbackService } from '../../project-status/project-feedback.service';
import { LearnerRepoService } from '../../project-status/learner-repo.service';
import { ProjectStatusService } from '../../project-status/project-status.service';

@Component({
  selector: 'app-project-page',
  imports: [AskAi, DeliveryForm, NgTemplateOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project.page.scss',
  templateUrl: './project.page.html',
})
export class ProjectPage {
  /** Bound from the :moduleId route param. */
  readonly moduleId = input.required<string>();
  /** From the route data: the same page shows the project, the workshop and the challenge. */
  readonly kind = input.required<ExerciseKind>();

  private readonly content = inject(ContentService);
  private readonly status = inject(ProjectStatusService);
  private readonly exercises = inject(ExerciseProgressService);
  private readonly repos = inject(LearnerRepoService);
  protected readonly objectives = inject(ObjectivesService);
  protected readonly feedback = inject(ProjectFeedbackService);

  protected readonly module = this.content.module(this.moduleId);
  protected readonly brief = this.content.projectBrief(this.moduleId, this.kind);
  // hasValue() first: reading the module throws when the content could not be loaded.
  protected readonly project = computed(() => (this.content.index.hasValue() ? exerciseOf(this.module(), this.kind()) : undefined));
  private readonly key = computed(() => exerciseKey(this.moduleId(), this.kind()));
  /** What the learner's assistant needs to know: the guide with its objectives and how each one is done. */
  protected readonly fullHtml = computed(() => {
    if (!this.brief.hasValue()) return '';
    const { html, objectives, htmlAfter } = this.brief.value();
    const items = objectives.map(({ title, html: detail, ways }) => {
      const how = ways.map((way) => `\n${this.wayLabels[way.kind]} ${way.html}`).join('');
      return `<li>${title}. ${detail}${how}</li>`;
    });
    return `${html}\n<h2>Objetivos</h2>\n<ul>${items.join('\n')}</ul>\n${htmlAfter}`;
  });

  /** With the full name of the repository; undefined while we do not know whose it is. */
  protected readonly tests = computed(() => {
    const tests = this.project()?.tests;
    return tests && this.repos.resolve(tests);
  });
  protected readonly kindLabels: Record<ExerciseKind, string> = {
    proyecto: 'Ejercicio práctico',
    taller: 'Taller con código existente',
    reto: 'Reto sin ayuda',
  };
  private readonly wayLabels: Record<WayKind, string> = {
    docs: 'A mano, con la documentación oficial:',
    guide: 'A mano, con la guía de la academia:',
    agent: 'Con un agente:',
  };

  /** Whether the form to change the repository is open, and whether what was typed is not valid. */
  protected readonly editingRepo = signal(false);
  protected readonly invalidRepo = signal(false);

  protected readonly progress = computed(() => {
    const project = this.project();
    return project && this.exercises.of(this.key(), project);
  });
  protected readonly passed = computed(() => {
    const tests = this.tests();
    return !!tests && this.status.of(tests) === 'passed';
  });
  /** Tested and self-checked objectives, in the order of the brief. */
  protected readonly groups = computed(() => {
    const all = this.brief.hasValue() ? this.brief.value().objectives : [];
    return [
      { title: 'Los comprueban los tests', objectives: all.filter((o) => o.tested) },
      { title: 'Los compruebas tú', objectives: all.filter((o) => !o.tested) },
    ].filter((group) => group.objectives.length > 0);
  });

  constructor() {
    effect(() => {
      const tests = this.tests();
      if (!tests) return;
      untracked(() => {
        this.status.check([tests]);
        void this.feedback.refresh(tests);
      });
    });
  }

  protected wayLabel(kind: WayKind): string {
    return this.wayLabels[kind];
  }

  protected result(tests: ProjectRef | undefined, title: string) {
    const feedback = tests && this.feedback.of(tests);
    return feedback?.kind === 'graded' ? feedback.results[title] : undefined;
  }

  protected chooseRepo(event: Event, text: string): void {
    event.preventDefault();
    const valid = this.repos.choose(this.project()!.tests!, text);
    this.invalidRepo.set(!valid);
    this.editingRepo.set(!valid);
  }

  protected tick(objectiveId: string, event: Event): void {
    this.objectives.set(this.key(), objectiveId, (event.target as HTMLInputElement).checked);
  }
}
