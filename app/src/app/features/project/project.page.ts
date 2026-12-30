import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../content/content.service';
import { ProjectState } from '../../project-status/project-state';
import { ProjectStatusService } from '../../project-status/project-status.service';

@Component({
  selector: 'app-project-page',
  imports: [RouterLink, ProjectState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project.page.scss',
  template: `
    <a class="back" [routerLink]="['/m', moduleId()]">← Índice de {{ module()?.title ?? 'el módulo' }}</a>
    @if (brief.error()) {
      <p class="state">
        @if (module() && !module()?.project) {
          Este módulo no tiene proyecto.
        } @else {
          No se pudo cargar el proyecto. Comprueba la conexión y vuelve a entrar.
        }
      </p>
    } @else if (brief.value(); as brief) {
      <div class="sheet">
        <header>
          <p class="meta">Proyecto práctico</p>
          <h1 class="page-title">{{ brief.title }}</h1>
          @if (module()?.project; as project) {
            <div class="status">
              <app-project-state [status]="projects.of(project)" />
              <a class="runs meta" [href]="'https://github.com/' + project.repo + '/actions/workflows/' + project.workflow">
                Ver los tests en GitHub
              </a>
            </div>
          }
        </header>
        <!-- Trusted HTML rendered from the project README at build time; Angular still sanitizes it. -->
        <article class="prose" [innerHTML]="brief.html"></article>
      </div>
    } @else {
      <p class="state">Cargando el proyecto…</p>
    }
  `,
})
export class ProjectPage {
  /** Bound from the :moduleId route param. */
  readonly moduleId = input.required<string>();

  private readonly content = inject(ContentService);
  protected readonly projects = inject(ProjectStatusService);
  protected readonly module = this.content.module(this.moduleId);
  protected readonly brief = this.content.projectBrief(this.moduleId);

  constructor() {
    effect(() => {
      // hasValue() first: reading the module throws when the content could not be loaded.
      const project = this.content.index.hasValue() ? this.module()?.project : undefined;
      if (project) untracked(() => this.projects.check([project]));
    });
  }
}
