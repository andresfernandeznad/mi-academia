import { ChangeDetectionStrategy, Component, effect, inject, input, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../content/content.service';
import { ProgressService } from '../../progress/progress.service';
import { EvidenceService } from '../../evidence/evidence.service';
import { ExerciseCard } from '../../exercises/exercise-card';
import { ProjectStatusService } from '../../project-status/project-status.service';

@Component({
  selector: 'app-module-page',
  imports: [DatePipe, RouterLink, ExerciseCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './module.page.scss',
  template: `
    @if (content.index.isLoading()) {
      <p class="state">Cargando el módulo…</p>
    } @else if (module(); as module) {
      <a class="back" routerLink="/">← Roadmap</a>
      <div class="sheet">
        <h1 class="page-title">{{ module.title }}</h1>
        @if (module.description) {
          <p class="description">{{ module.description }}</p>
        }
        @let done = progress.ofModule(module);
        <div class="progress">
          <p class="progress-label meta">{{ done.done }} de {{ done.total }} lecciones completadas</p>
          <span class="bar" aria-hidden="true">
            <span class="bar-fill" [style.width.%]="(done.done / done.total) * 100"></span>
          </span>
        </div>
        @if (module.project; as project) {
          <app-exercise-card class="project" [moduleId]="module.id" [project]="project" />
          @let proof = evidence.of(module);
          @if (proof.proof) {
            <p class="meta">
              <span class="passed"><span aria-hidden="true">✓</span> {{ proof.proof === 'tests' ? 'Superado' : 'Entregado' }}</span>
              @if (proof.proof === 'delivery') {
                · valorado por ti
              }
            </p>
          }
          @if (module.workshop; as workshop) {
            <app-exercise-card class="workshop" kind="taller" label="Taller con código existente" [moduleId]="module.id" [project]="workshop" />
          }
          @if (module.challenge; as challenge) {
            <div class="challenge">
              <h2>Reto a los 30 días</h2>
              @switch (proof.challenge?.state) {
                @case ('demonstrated') {
                  <p><span class="passed"><span aria-hidden="true">✓</span> Demostrado</span> sin ayuda el {{ proof.challenge!.on | date: 'd/M/y' }}.</p>
                }
                @case ('reinforce') {
                  <p><strong>Por reforzar.</strong> Repasa lo que te faltó y repítelo desde el {{ proof.challenge!.on | date: 'd/M/y' }}.</p>
                }
                @case ('ready') {
                  <p>Ha pasado un mes: comprueba qué sabes hacer todavía sin ayuda.</p>
                }
                @case ('waiting') {
                  <p>Se abre el {{ proof.challenge!.on | date: 'd/M/y' }}. Hasta entonces, mejor no lo mires.</p>
                }
                @default {
                  <p>Un ejercicio corto y sin ayuda, un mes después de superar el módulo.</p>
                }
              }
              @if (proof.challenge && proof.challenge.state !== 'waiting') {
                <a class="button" [routerLink]="['/m', module.id, 'reto']">{{ challenge.title }} · {{ challenge.time }}</a>
              }
            </div>
          }
        }
        @if (done.done < done.total) {
          <a class="diagnosis" [routerLink]="['/m', module.id, 'diagnostico']">¿Ya sabes algo de esto? Haz el diagnóstico →</a>
        }
        <ol class="rows">
          @for (lesson of module.lessons; track lesson.id; let i = $index) {
            @let completed = progress.isCompleted(lesson);
            <li>
              <a class="row" [class.done]="completed" [routerLink]="['/m', module.id, lesson.id]">
                @if (completed) {
                  <span class="index"><span aria-hidden="true">✓</span><span class="visually-hidden">Completada</span></span>
                } @else {
                  <span class="index">{{ i + 1 < 10 ? '0' : '' }}{{ i + 1 }}</span>
                }
                <span class="title">{{ lesson.title }}</span>
                <span class="aside">{{ lesson.minutes }} min</span>
              </a>
            </li>
          }
        </ol>
      </div>
    } @else {
      <p class="state">Ese módulo no existe. Vuelve al roadmap para elegir otro.</p>
      <a class="back" routerLink="/">← Roadmap</a>
    }
  `,
})
export class ModulePage {
  /** Bound from the :moduleId route param. */
  readonly moduleId = input.required<string>();

  protected readonly content = inject(ContentService);
  protected readonly module = this.content.module(this.moduleId);
  protected readonly progress = inject(ProgressService);
  protected readonly evidence = inject(EvidenceService);
  private readonly projects = inject(ProjectStatusService);

  constructor() {
    effect(() => {
      // hasValue() first: reading the module throws when the content could not be loaded.
      const tests = this.content.index.hasValue() ? this.module()?.project?.tests : undefined;
      if (tests) untracked(() => this.projects.check([tests]));
    });
  }
}
