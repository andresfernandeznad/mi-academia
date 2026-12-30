import { ProjectRef, ProjectSummary } from '../content/content.model';

/** What the app needs from the GitHub REST API; everything else is ignored. */
export interface WorkflowRun {
  id: number;
  html_url: string;
  status: string;
  conclusion: string | null;
  updated_at: string;
  referenced_workflows?: { path: string }[];
}

export interface WorkflowJob {
  id: number;
  steps?: { name: string; conclusion: string | null }[];
}

export interface Annotation {
  title: string | null;
  message: string;
}

export interface TestFailure {
  test: string;
  message: string;
}

/** What the latest push of the learner says about each tested objective. */
export type ProjectFeedback =
  | { kind: 'none' }
  | {
      kind: 'running' | 'broken' | 'graded' | 'ungraded';
      runId: number;
      /** Changes when the same run is launched again. */
      updatedAt: string;
      url: string;
      /** By objective title. Only for `graded`. */
      results: Record<string, { passed: boolean; failures: TestFailure[] }>;
    };

/** Whether the original tests graded the run. Anyone can edit the workflow of their own repository. */
export function isOfficial(run: WorkflowRun, project: ProjectRef): boolean {
  const { grader } = project;
  // GitHub does not distinguish case in names.
  const prefix = `${grader}/`.toLowerCase();
  return !grader || !!run.referenced_workflows?.some(({ path }) => path.toLowerCase().startsWith(prefix));
}

const COMPILE_STEP = 'Compile';
const OBJECTIVE_PREFIX = 'Objetivo: ';

/**
 * `ungraded`: the run did not use the original tests (see isOfficial).
 * `broken`: the workflow ended without grading any objective, almost always because the code does
 * not compile. Titles of annotations are "<objective> | <Class.test>" (report-test-failures.py).
 */
export function toFeedback(run: WorkflowRun, job: WorkflowJob | undefined, annotations: Annotation[]): ProjectFeedback {
  const base = { runId: run.id, updatedAt: run.updated_at, url: run.html_url };
  if (run.status !== 'completed') return { ...base, kind: 'running', results: {} };

  const steps = job?.steps ?? [];
  const graded = steps.filter(
    (step) => step.name.startsWith(OBJECTIVE_PREFIX) && ['success', 'failure'].includes(step.conclusion ?? ''),
  );
  if (graded.length === 0 || steps.find((step) => step.name === COMPILE_STEP)?.conclusion === 'failure') {
    return { ...base, kind: 'broken', results: {} };
  }

  const results = Object.fromEntries(
    graded.map((step) => {
      const title = step.name.slice(OBJECTIVE_PREFIX.length);
      const failures = annotations.flatMap((annotation) => {
        const [objective, test] = (annotation.title ?? '').split(' | ');
        return objective === title && test ? [{ test, message: annotation.message }] : [];
      });
      return [title, { passed: step.conclusion === 'success', failures }];
    }),
  );
  return { ...base, kind: 'graded', results };
}

/** Ids of the objectives that are done: tested ones by GitHub, the rest by the learner. */
export function doneObjectives(
  project: ProjectSummary,
  ticked: ReadonlySet<string>,
  passed: boolean,
  feedback: ProjectFeedback | undefined,
): ReadonlySet<string> {
  const results = feedback?.kind === 'graded' ? feedback.results : {};
  return new Set(
    project.objectives
      .filter((o) => (o.tested ? passed || results[o.title]?.passed : ticked.has(o.id)))
      .map((o) => o.id),
  );
}
