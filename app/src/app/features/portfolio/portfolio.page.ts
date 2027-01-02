import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { firstValueFrom, timeout } from 'rxjs';
import { ContentService } from '../../content/content.service';
import { DeliveriesService } from '../../evidence/deliveries.service';
import { isPublicUrl } from '../../evidence/evidence';
import { EvidenceService } from '../../evidence/evidence.service';
import { exerciseKey } from '../../exercises/exercise-key';
import { PortfolioProject, portfolioHtml } from '../../portfolio/portfolio-html';
import { PortfolioEntry, PortfolioService } from '../../portfolio/portfolio.service';
import { fromReadme, readmeAddress } from '../../portfolio/readme';
import { LearnerRepoService } from '../../project-status/learner-repo.service';
import { ProjectStatusService } from '../../project-status/project-status.service';

interface Exercise {
  key: string;
  title: string;
  /** Where the work is, as far as the app knows. */
  url: string;
  proof: NonNullable<PortfolioProject['proof']>;
}

/** Writes the public page of the learner. It is published by them, by hand, after seeing it. */
@Component({
  selector: 'app-portfolio-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './portfolio.page.scss',
  templateUrl: './portfolio.page.html',
})
export class PortfolioPage {
  protected readonly content = inject(ContentService);
  protected readonly portfolio = inject(PortfolioService);
  private readonly evidence = inject(EvidenceService);
  private readonly deliveries = inject(DeliveriesService);
  private readonly repos = inject(LearnerRepoService);
  private readonly status = inject(ProjectStatusService);
  private readonly http = inject(HttpClient);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly document = inject(DOCUMENT);

  /** Only what has something behind it: a portfolio must be true. */
  protected readonly exercises = computed<Exercise[]>(() => {
    const modules = this.content.index.hasValue() ? this.content.index.value().phases.flatMap((phase) => phase.modules) : [];
    return modules.flatMap((module) => {
      const found: Exercise[] = [];
      const { proof, delivery } = this.evidence.of(module);
      const tests = module.project?.tests && this.repos.resolve(module.project.tests);
      if (module.project && proof === 'tests' && tests) {
        found.push({
          key: exerciseKey(module.id, 'proyecto'),
          title: module.project.title,
          url: `https://github.com/${tests.repo}/tree/${tests.branch}`,
          proof: {
            text: 'Pasa los tests originales del ejercicio, que no escribí yo',
            url: `https://github.com/${tests.repo}/actions/workflows/${tests.workflow}?query=is%3Asuccess+event%3Apush`,
          },
        });
      } else if (module.project && delivery) {
        found.push({
          key: exerciseKey(module.id, 'proyecto'),
          title: module.project.title,
          url: delivery.url,
          proof: { text: 'Comprobado por mí con los objetivos del ejercicio' },
        });
      }
      const challenge = this.deliveries.of(exerciseKey(module.id, 'reto'));
      if (module.challenge && challenge?.missing === 0) {
        found.push({
          key: exerciseKey(module.id, 'reto'),
          title: module.challenge.title,
          url: challenge.url,
          proof: { text: 'Hecho sin ayuda y comprobado por mí' },
        });
      }
      return found;
    });
  });

  protected readonly included = computed(() => this.exercises().filter(({ key }) => this.portfolio.entry(key)?.included));
  /** Names what is missing instead of publishing an empty page. */
  protected readonly missing = computed(() => [
    ...(this.portfolio.draft().name.trim() ? [] : ['tu nombre']),
    ...this.included().flatMap((exercise) => [
      ...(this.portfolio.entry(exercise.key)!.problem.trim() ? [] : [`el problema de «${exercise.title}»`]),
      ...(isPublicUrl(this.urlOf(exercise)) ? [] : [`un enlace https a «${exercise.title}»`]),
    ]),
  ]);
  protected readonly html = computed(() => {
    const { name, headline, github } = this.portfolio.draft();
    return portfolioHtml({
      name,
      headline,
      github,
      projects: this.included().map((exercise) => {
        const { problem, decision, authorship } = this.portfolio.entry(exercise.key)!;
        return { title: exercise.title, problem, decision, authorship, url: this.urlOf(exercise), proof: exercise.proof };
      }),
    });
  });
  /** Safe to trust: portfolioHtml escapes every text, and the sandbox of the frame runs no code. */
  protected readonly preview = computed(() => this.sanitizer.bypassSecurityTrustHtml(this.html()));
  protected readonly seen = signal(false);

  /** Exercise whose README was asked for, and how it went. */
  protected readonly readme = signal<{ key: string; state: 'asking' | 'done' | 'empty' | 'failed' } | undefined>(undefined);

  constructor() {
    effect(() => {
      if (!this.content.index.hasValue()) return;
      const tests = this.content.index.value().phases.flatMap((phase) => phase.modules.flatMap((module) => module.project?.tests ?? []));
      untracked(() => this.status.check(tests));
    });
  }

  protected urlOf(exercise: Exercise): string {
    return this.portfolio.entry(exercise.key)?.url || exercise.url;
  }

  protected write(key: string, field: Exclude<keyof PortfolioEntry, 'included'>, event: Event): void {
    this.portfolio.changeEntry(key, { [field]: (event.target as HTMLInputElement).value });
  }

  /** Fills only what is empty: what the learner wrote here is theirs. */
  protected async bring(exercise: Exercise): Promise<void> {
    const key = exercise.key;
    const address = readmeAddress(this.urlOf(exercise));
    if (!address) return this.readme.set({ key, state: 'failed' });
    this.readme.set({ key, state: 'asking' });
    try {
      const headers = { Accept: 'application/vnd.github.raw+json' };
      const text = await firstValueFrom(this.http.get(address, { headers, responseType: 'text' }).pipe(timeout(10_000)));
      const found = fromReadme(text);
      const { problem = '', decision = '' } = this.portfolio.entry(key) ?? {};
      this.portfolio.changeEntry(key, { problem: problem || found.problem, decision: decision || found.decision });
      this.readme.set({ key, state: found.problem || found.decision ? 'done' : 'empty' });
    } catch {
      this.readme.set({ key, state: 'failed' });
    }
  }

  protected download(): void {
    const url = URL.createObjectURL(new Blob([this.html()], { type: 'text/html' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = 'index.html';
    link.click();
    URL.revokeObjectURL(url);
  }
}
