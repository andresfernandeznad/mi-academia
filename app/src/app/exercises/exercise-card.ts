import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExerciseKind, ProjectSummary } from '../content/content.model';
import { exerciseKey } from './exercise-key';
import { ExerciseProgressService } from './exercise-progress.service';

/** Entry to a practical exercise: what it is, where it is done and how far the learner is. */
@Component({
  selector: 'app-exercise-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './exercise-card.scss',
  template: `
    <a class="card" [routerLink]="['/m', moduleId(), kind()]">
      <span class="text">
        <span class="meta">{{ label() }}</span>
        <span class="title">{{ project().title }}</span>
        <span class="meta">En el ordenador, fuera de la app · {{ project().time }}</span>
        <span class="meta">
          @if (progress().done.size === progress().total) {
            <span class="passed"><span aria-hidden="true">✓</span> Todos los objetivos cumplidos</span>
          } @else {
            {{ progress().done.size }} de {{ progress().total }} objetivos
          }
        </span>
      </span>
      <span aria-hidden="true">→</span>
    </a>
  `,
})
export class ExerciseCard {
  readonly moduleId = input.required<string>();
  readonly project = input.required<ProjectSummary>();
  readonly kind = input<ExerciseKind>('proyecto');
  readonly label = input('Ejercicio práctico');

  private readonly exercises = inject(ExerciseProgressService);
  protected readonly progress = computed(() => this.exercises.of(exerciseKey(this.moduleId(), this.kind()), this.project()));
}
