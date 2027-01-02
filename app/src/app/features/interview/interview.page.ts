import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, linkedSignal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CopyPrompt } from '../../ask/copy-prompt';
import { Interview, InterviewCriterion, ProjectBrief } from '../../content/content.model';
import { ContentService } from '../../content/content.service';
import { EvidenceService } from '../../evidence/evidence.service';
import { interviewPrompt } from '../../interview/interview-prompt';
import { PortfolioService } from '../../portfolio/portfolio.service';
import { LearnerRepoService } from '../../project-status/learner-repo.service';
import { ProjectStatusService } from '../../project-status/project-status.service';
import { StudyPathService } from '../../skills/study-path.service';

/** Before: a script for the learner's own assistant. After: what to study, from the criteria that were not met. */
@Component({
  selector: 'app-interview-page',
  imports: [RouterLink, CopyPrompt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './interview.page.scss',
  template: `
    <a class="back" routerLink="/practica">← Practicar</a>
    @if (interviews.error() || content.index.error() || brief.error()) {
      <p class="state">No se pudo cargar la entrevista. Comprueba la conexión y recarga la página.</p>
    } @else if (interview(); as interview) {
      <div class="sheet">
        <h1 class="page-title">Entrevista de práctica</h1>
        <p class="intro">
          Tu asistente hace de entrevistador y pregunta por tu proyecto. Sirve para practicar: la app no ve la conversación y no
          cuenta como prueba en tu mapa.
        </p>
        <fieldset>
          <legend>¿Para qué puesto?</legend>
          @for (option of interviews.value(); track option.path) {
            <label>
              <input type="radio" name="path" [checked]="option.path === interview.path" (change)="path.set(option.path)" />
              {{ option.title }}
            </label>
          }
        </fieldset>
        <label class="field">
          Proyecto que vas a defender
          <select (change)="moduleId.set($any($event.target).value)">
            @for (module of projects(); track module.id) {
              <option [value]="module.id" [selected]="module.id === moduleId()">{{ module.project!.title }}</option>
            }
          </select>
        </label>

        <section>
          <h2>1. Haz la entrevista</h2>
          <p>{{ interview.summary }} Son {{ minutes() }} minutos. Mejor en voz alta y sin mirar tu código.</p>
          <ol class="rounds">
            @for (round of interview.rounds; track round.title) {
              <li>{{ round.title }} <span class="meta">{{ round.minutes }} min</span></li>
            }
          </ol>
          @if (prompt(); as prompt) {
            <app-copy-prompt
              label="Copiar el guion"
              copied="Pégalo en una conversación nueva de tu asistente. Con el modo de voz se parece más a una entrevista real."
              [primary]="true"
              [prompt]="prompt"
            />
          } @else {
            <p class="state">Preparando el guion…</p>
          }
          <p class="note">
            El guion lleva el enlace a tu repositorio y lo que escribiste en tu portfolio. Revísalo antes de pegarlo.
          </p>
        </section>

        <section>
          <h2>2. Apunta el resultado</h2>
          <p>
            Marca lo que tu asistente haya podido citar de tus respuestas y lo que no aplique a este proyecto. Un asistente también se equivoca: si no estás de
            acuerdo, manda la cita. Esto no se guarda.
          </p>
          @for (round of interview.rounds; track round.title) {
            <fieldset>
              <legend>{{ round.title }}</legend>
              @for (criterion of round.criteria; track criterion.text) {
                <label>
                  <input type="checkbox" [checked]="met().has(criterion.text)" (change)="toggle(criterion.text)" />
                  {{ criterion.text }}
                </label>
              }
            </fieldset>
          }
          @if (!closed()) {
            <button type="button" class="button" (click)="closed.set(true)">Ver mis puntos débiles</button>
          }
        </section>

        @if (closed()) {
          <section role="status">
            <h2>3. Tus puntos débiles</h2>
            @if (weak().length === 0) {
              <p>Ninguno en esta ronda. Repite con otro proyecto, o pide a una persona que te entreviste.</p>
            } @else {
              <ul class="rows">
                @for (criterion of weak(); track criterion.text) {
                  <li class="row">
                    <span>
                      <span class="title">{{ criterion.text }}</span>
                      @if (criterion.module.available) {
                        <a [routerLink]="['/m', criterion.module.id]">{{ criterion.module.title }} →</a>
                      } @else {
                        <span class="sub">{{ criterion.module.title }}, próximamente</span>
                      }
                    </span>
                  </li>
                }
              </ul>
            }
          </section>
        }
      </div>
    } @else {
      <p class="state">Cargando la entrevista…</p>
    }
  `,
})
export class InterviewPage {
  protected readonly content = inject(ContentService);
  private readonly evidence = inject(EvidenceService);
  private readonly status = inject(ProjectStatusService);
  private readonly repos = inject(LearnerRepoService);
  private readonly portfolio = inject(PortfolioService);
  private readonly chosenPath = inject(StudyPathService).current();

  protected readonly interviews = httpResource<Interview[]>(() => 'content/entrevistas.json', { defaultValue: [] });
  protected readonly path = linkedSignal<Interview['path']>(() => (this.chosenPath === 'both' ? 'full-stack' : this.chosenPath));
  protected readonly interview = computed(() =>
    this.interviews.hasValue() && this.projects().length > 0
      ? this.interviews.value().find((interview) => interview.path === this.path())
      : undefined,
  );
  protected readonly minutes = computed(() => (this.interview()?.rounds ?? []).reduce((total, round) => total + round.minutes, 0));

  protected readonly projects = computed(() =>
    this.content.index.hasValue()
      ? this.content.index.value().phases.flatMap((phase) => phase.modules.filter((module) => module.project))
      : [],
  );
  /** The last project of the roadmap that is done, until the learner chooses. */
  protected readonly moduleId = linkedSignal<string>(() => {
    const projects = this.projects();
    return (projects.filter((module) => this.evidence.of(module).proof).at(-1) ?? projects.at(0))?.id ?? '';
  });
  protected readonly brief = httpResource<ProjectBrief>(() => (this.moduleId() ? `content/${this.moduleId()}/proyecto.json` : undefined));

  protected readonly prompt = computed(() => {
    const interview = this.interview();
    const module = this.projects().find((project) => project.id === this.moduleId());
    if (!interview || !module || !this.brief.hasValue()) return undefined;
    const entry = this.portfolio.entry(module.id);
    const tests = module.project?.tests;
    const repo = tests && this.repos.resolve(tests);
    const url = entry?.url || this.evidence.of(module).delivery?.url || (repo && `https://github.com/${repo.repo}/tree/${repo.branch}`);
    return interviewPrompt({
      interview,
      title: module.project!.title,
      html: this.brief.value().html,
      objectives: module.project!.objectives.map((objective) => objective.title),
      url,
      notes: [entry?.problem, entry?.decision, entry?.authorship].filter(Boolean).join('\n\n'),
    });
  });

  // Both start again with another interview.
  protected readonly met = linkedSignal<unknown, ReadonlySet<string>>({
    source: () => [this.path(), this.moduleId()],
    computation: () => new Set(),
  });
  protected readonly closed = linkedSignal<unknown, boolean>({ source: () => [this.path(), this.moduleId()], computation: () => false });
  protected readonly weak = computed<InterviewCriterion[]>(() =>
    (this.interview()?.rounds ?? []).flatMap((round) => round.criteria.filter((criterion) => !this.met().has(criterion.text))),
  );

  constructor() {
    effect(() => {
      const tests = this.projects().flatMap((module) => module.project?.tests ?? []);
      untracked(() => this.status.check(tests));
    });
  }

  protected toggle(text: string): void {
    const met = new Set(this.met());
    if (!met.delete(text)) met.add(text);
    this.met.set(met);
  }
}
