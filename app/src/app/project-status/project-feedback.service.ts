import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { ProjectRef } from '../content/content.model';
import { NOW } from '../review/today';
import { Annotation, ProjectFeedback, WorkflowJob, WorkflowRun, isOfficial, toFeedback } from './project-feedback';
import { LearnerRepoService } from './learner-repo.service';
import { ProjectStatusService } from './project-status.service';

export const PROJECT_FEEDBACK_STORAGE_KEY = 'mi-academia:project-feedback';

/** `offline`: no answer. `refused`: GitHub said no, usually the limit of 60 requests per hour and IP. */
export type FeedbackProblem = 'offline' | 'refused';

/** On its own the page asks at most this often; the button always asks. */
const RECHECK_MS = 2 * 60 * 1000;
const TIMEOUT_MS = 10_000;

/**
 * What the latest push to the learner's branch passes and fails, from the public GitHub API.
 * The last answer is kept on this device, so it can be read offline.
 */
@Injectable({ providedIn: 'root' })
export class ProjectFeedbackService {
  private readonly http = inject(HttpClient);
  private readonly now = inject(NOW);
  private readonly status = inject(ProjectStatusService);
  private readonly repos = inject(LearnerRepoService);

  private readonly stored = signal<Record<string, ProjectFeedback>>(readStored());
  private readonly problems = signal<Record<string, FeedbackProblem | undefined>>({});
  private readonly asking = signal<ReadonlySet<string>>(new Set());
  private readonly askedAt = new Map<string, number>();

  of(project: ProjectRef): ProjectFeedback | undefined {
    return this.stored()[this.keyOf(project)];
  }

  problem(project: ProjectRef): FeedbackProblem | undefined {
    return this.problems()[this.keyOf(project)];
  }

  isAsking(project: ProjectRef): boolean {
    return this.asking().has(this.keyOf(project));
  }

  /** For page visits: does nothing if GitHub was asked a moment ago. */
  async refresh(project: ProjectRef): Promise<void> {
    const elapsed = Date.parse(this.now()) - (this.askedAt.get(this.keyOf(project)) ?? -Infinity);
    if (elapsed < 0 || elapsed >= RECHECK_MS) await this.ask(project);
  }

  async ask(entry: ProjectRef): Promise<void> {
    const project = this.repos.resolve(entry);
    if (!project) return;
    const key = this.keyOf(project);
    if (this.asking().has(key)) return;
    this.asking.update((keys) => new Set([...keys, key]));
    this.askedAt.set(key, Date.parse(this.now()));
    try {
      const feedback = await this.fetch(project);
      this.stored.update((all) => ({ ...all, [key]: feedback }));
      this.problems.update((all) => ({ ...all, [key]: undefined }));
      this.save();
    } catch (error) {
      const offline = !(error instanceof HttpErrorResponse) || error.status === 0 || error.status === 504;
      this.problems.update((all) => ({ ...all, [key]: offline ? 'offline' : 'refused' }));
    } finally {
      this.asking.update((keys) => new Set([...keys].filter((other) => other !== key)));
    }
  }

  private async fetch(project: ProjectRef): Promise<ProjectFeedback> {
    const api = `https://api.github.com/repos/${project.repo}`;
    // event=push leaves out pull requests, which anyone could open from a fork.
    const { workflow_runs: runs } = await this.get<{ workflow_runs: WorkflowRun[] }>(
      `${api}/actions/workflows/${project.workflow}/runs`,
      { branch: project.branch, event: 'push', per_page: 1 },
    );
    const run = runs[0];
    if (!run) return { kind: 'none' };
    if (run.status !== 'completed') return toFeedback(run, undefined, []);
    if (!isOfficial(run, project)) {
      return { kind: 'ungraded', runId: run.id, updatedAt: run.updated_at, url: run.html_url, results: {} };
    }
    if (run.conclusion === 'success') this.status.markPassed(project);

    // The same finished run always says the same: save the other two requests.
    const last = this.of(project);
    if (last && last.kind !== 'none' && last.kind !== 'running' && last.runId === run.id && last.updatedAt === run.updated_at) {
      return last;
    }
    const { jobs } = await this.get<{ jobs: WorkflowJob[] }>(`${api}/actions/runs/${run.id}/jobs`);
    const job = jobs[0];
    const annotations =
      job && run.conclusion !== 'success'
        ? await this.get<Annotation[]>(`${api}/check-runs/${job.id}/annotations`, { per_page: 50 })
        : [];
    return toFeedback(run, job, annotations);
  }

  /** By full repository name, so that two learners on this device never see each other's results. */
  private keyOf(project: ProjectRef): string {
    const { repo, workflow, branch } = this.repos.resolve(project) ?? project;
    return `${repo}/${workflow}/${branch}`;
  }

  private get<T>(url: string, params: Record<string, string | number> = {}): Promise<T> {
    return firstValueFrom(this.http.get<T>(url, { params }).pipe(timeout(TIMEOUT_MS)));
  }

  private save(): void {
    try {
      localStorage.setItem(PROJECT_FEEDBACK_STORAGE_KEY, JSON.stringify(this.stored()));
    } catch {
      // Storage blocked (private mode): the answer simply lasts for this visit.
    }
  }
}

function readStored(): Record<string, ProjectFeedback> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(PROJECT_FEEDBACK_STORAGE_KEY) ?? '{}');
    return typeof all === 'object' && all !== null ? (all as Record<string, ProjectFeedback>) : {};
  } catch {
    return {};
  }
}
