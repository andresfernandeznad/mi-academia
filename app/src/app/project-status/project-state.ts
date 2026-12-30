import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProjectStatus } from './project-status.service';

/** The state of a practice project in words, announced when the answer from GitHub arrives. */
@Component({
  selector: 'app-project-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="meta" role="status">
      @switch (status()) {
        @case ('passed') {
          <span class="passed"><span aria-hidden="true">✓</span> Superado</span>
        }
        @case ('pending') {
          Tests pendientes
        }
        @case ('unknown') {
          No se pudo comprobar
        }
        @default {
          Comprobando…
        }
      }
    </span>
  `,
})
export class ProjectState {
  readonly status = input.required<ProjectStatus>();
}
