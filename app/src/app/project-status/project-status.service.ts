import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT, DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timeout } from 'rxjs';
import { ProjectRef } from '../content/content.model';
import { localDate } from '../review/leitner';
import { NOW } from '../review/today';
import { LearnerRepoService } from './learner-repo.service';
import { WorkflowRun, isOfficial } from './project-feedback';

/** `pending`: GitHub answered and no run has passed. `unknown`: GitHub could not be asked. */
export type ProjectStatus = 'checking' | 'passed' | 'pending' | 'unknown';

interface StoredStatus {
  status: Exclude<ProjectStatus, 'checking'>;
  /** Instant (ISO 8601) of the last answer from GitHub, including refusals. Once passed, of the run that passed. */
  checkedAt: string;
}

export const PROJECT_STATUS_STORAGE_KEY = 'mi-academia:project-status';

/** The anonymous GitHub API allows 60 requests per hour and IP. */
const RECHECK_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 10_000;

/** Of a resolved project, so that two learners on this device never see each other's results. */
const keyOf = (project: ProjectRef) => `${project.repo}/${project.workflow}`;

/**
 * Whether the tests of a practice project have passed in GitHub Actions, from the public API.
 * One successful run is enough and "passed" is final: it is remembered on this device, works
 * offline and is never asked again. It does not sync, because every device can ask GitHub.
 */
@Injectable({ providedIn: 'root' })
export class ProjectStatusService {
  private readonly http = inject(HttpClient);
  private readonly now = inject(NOW);
  private readonly destroyRef = inject(DestroyRef);
  private readonly repos = inject(LearnerRepoService);

  private readonly stored = signal<Record<string, StoredStatus>>(readStored());
  /** Failed for lack of connection. Not stored: worth retrying as soon as there is a chance. */
  private readonly unreachable = signal<ReadonlySet<string>>(new Set());
  private readonly running = new Set<string>();
  private readonly watched = new Map<string, ProjectRef>();

  constructor() {
    const document = inject(DOCUMENT);
    const recheck = () => this.check([...this.watched.values()]);
    const visible = () => {
      if (document.visibilityState === 'visible') recheck();
    };
    addEventListener('online', recheck);
    document.addEventListener('visibilitychange', visible);
    this.destroyRef.onDestroy(() => {
      removeEventListener('online', recheck);
      document.removeEventListener('visibilitychange', visible);
    });
  }

  of(entry: ProjectRef): ProjectStatus {
    const project = this.repos.resolve(entry);
    if (!project) return 'pending';
    const key = keyOf(project);
    if (this.stored()[key]?.status === 'passed') return 'passed';
    return this.unreachable().has(key) ? 'unknown' : (this.stored()[key]?.status ?? 'checking');
  }

  /** Local day on which the tests passed, as far as this device knows. */
  passedOn(entry: ProjectRef): string | undefined {
    const project = this.repos.resolve(entry);
    const last = project && this.stored()[keyOf(project)];
    return last?.status === 'passed' ? localDate(new Date(last.checkedAt)) : undefined;
  }

  /** Asks GitHub about the projects that need it; cheap to call on every visit. */
  check(projects: readonly ProjectRef[]): void {
    for (const entry of projects) {
      const project = this.repos.resolve(entry);
      if (!project) continue;
      const key = keyOf(project);
      this.watched.set(key, project);
      if (!this.running.has(key) && this.isDue(this.stored()[key])) this.ask(key, project);
    }
  }

  /** For who already knows that a run succeeded, so the module does not wait for the next check. */
  markPassed(project: ProjectRef): void {
    if (this.of(project) !== 'passed') this.answered(keyOf(project), 'passed');
  }

  private isDue(last: StoredStatus | undefined): boolean {
    if (!last) return true;
    if (last.status === 'passed') return false;
    const elapsed = Date.parse(this.now()) - Date.parse(last.checkedAt);
    // Negative when the device clock was moved back: ask, rather than wait for it to catch up.
    return !(elapsed >= 0 && elapsed < RECHECK_MS);
  }

  private ask(key: string, project: ProjectRef): void {
    this.running.add(key);
    // event=push leaves out runs from pull requests, which anyone could open from a fork.
    this.http
      .get<{ total_count?: unknown; workflow_runs?: WorkflowRun[] } | null>(
        `https://api.github.com/repos/${project.repo}/actions/workflows/${project.workflow}/runs`,
        { params: { status: 'success', event: 'push', per_page: project.grader ? 20 : 1 } },
      )
      .pipe(timeout(TIMEOUT_MS), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (body) => {
          // With a grader, a success only counts if it comes from the original tests.
          const runs = body?.workflow_runs?.filter((run) => !project.grader || isOfficial(run, project));
          const count = project.grader ? runs?.length : body?.total_count;
          // GitHub lists the newest first. The day of the oldest is the same on every device.
          const passedAt = runs?.at(-1)?.updated_at;
          this.answered(key, typeof count !== 'number' ? 'unknown' : count > 0 ? 'passed' : 'pending', passedAt);
        },
        error: (error: unknown) => {
          if (isUnreachable(error)) {
            this.running.delete(key);
            this.unreachable.update((keys) => new Set([...keys, key]));
          } else {
            // GitHub refused (rate limit, missing workflow…): insisting would not help.
            this.answered(key, 'unknown');
          }
        },
      });
  }

  private answered(key: string, status: StoredStatus['status'], passedAt?: string): void {
    this.running.delete(key);
    this.unreachable.update((keys) => new Set([...keys].filter((other) => other !== key)));
    this.stored.update((all) => ({ ...all, [key]: { status, checkedAt: (status === 'passed' && passedAt) || this.now() } }));
    try {
      localStorage.setItem(PROJECT_STATUS_STORAGE_KEY, JSON.stringify(this.stored()));
    } catch {
      // Storage blocked (private mode): the answer simply lasts for this visit.
    }
  }
}

/** No answer at all, or the 504 that the Angular service worker makes up while offline. */
function isUnreachable(error: unknown): boolean {
  return !(error instanceof HttpErrorResponse) || error.status === 0 || error.status === 504;
}

function readStored(): Record<string, StoredStatus> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(PROJECT_STATUS_STORAGE_KEY) ?? '{}');
    if (typeof all !== 'object' || all === null) return {};
    return Object.fromEntries(
      Object.entries(all).filter(([, entry]) => ['passed', 'pending', 'unknown'].includes(entry?.status)),
    );
  } catch {
    return {};
  }
}
