import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../content/content.service';
import { ExerciseCard } from '../../exercises/exercise-card';
import { ProjectFeedbackService } from '../../project-status/project-feedback.service';
import { ProjectStatusService } from '../../project-status/project-status.service';

/** Every practical exercise in one place, with its progress. */
@Component({
  selector: 'app-exercises-page',
  imports: [RouterLink, ExerciseCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .intro {
      max-width: var(--measure);
      margin: 12px 0 24px;
      color: var(--muted);
    }

    app-exercise-card {
      display: block;
      margin-bottom: 12px;
    }
  `,
  template: `
    <a class="back" routerLink="/">← Roadmap</a>
    @if (content.index.error()) {
      <p class="state">No se pudieron cargar los ejercicios. Comprueba la conexión y recarga la página.</p>
    } @else if (content.index.hasValue()) {
      <div class="sheet">
        <h1 class="page-title">Ejercicios prácticos</h1>
        <p class="intro">
          Se hacen en el ordenador, fuera de la app. Cada uno resuelve un problema real y termina en algo que puedes
          enseñar en tu portfolio. Aquí ves qué objetivos llevas y cuál es el siguiente.
        </p>
        @for (module of modules(); track module.id) {
          <app-exercise-card [moduleId]="module.id" [project]="module.project!" [label]="module.title" />
          @if (module.workshop; as workshop) {
            <app-exercise-card kind="taller" [moduleId]="module.id" [project]="workshop" [label]="module.title + ' · taller'" />
          }
        }
      </div>
    } @else {
      <p class="state">Cargando los ejercicios…</p>
    }
  `,
})
export class ExercisesPage {
  protected readonly content = inject(ContentService);
  private readonly status = inject(ProjectStatusService);
  private readonly feedback = inject(ProjectFeedbackService);

  protected readonly modules = computed(() =>
    this.content.index.hasValue()
      ? this.content.index.value().phases.flatMap((phase) => phase.modules.filter((module) => module.project))
      : [],
  );

  constructor() {
    effect(() => {
      const tests = this.modules().flatMap((module) => module.project?.tests ?? []);
      untracked(() => {
        this.status.check(tests);
        for (const project of tests) void this.feedback.refresh(project);
      });
    });
  }
}
