import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectRef } from '../content/content.model';
import { NOW } from '../review/today';
import { PROJECT_FEEDBACK_STORAGE_KEY, ProjectFeedbackService } from './project-feedback.service';
import { PROJECT_STATUS_STORAGE_KEY, ProjectStatusService } from './project-status.service';

const project: ProjectRef = { repo: 'octocat/hello', workflow: 'curso-0.yml', branch: 'curso-0' };
const API = 'https://api.github.com/repos/octocat/hello';
const LATEST = `${API}/actions/workflows/curso-0.yml/runs?branch=curso-0&event=push&per_page=1`;
const run = { id: 7, html_url: 'u', status: 'completed', conclusion: 'failure', updated_at: 'a' };

describe('ProjectFeedbackService', () => {
  let http: HttpTestingController;
  let now: string;

  const forget = () =>
    [PROJECT_FEEDBACK_STORAGE_KEY, PROJECT_STATUS_STORAGE_KEY].forEach((key) => localStorage.removeItem(key));

  /** A fresh service, as after reopening the app. */
  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: NOW, useValue: () => now }],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(ProjectFeedbackService);
  };

  const answer = (url: string, body: object) => vi.waitFor(() => http.expectOne(url).flush(body));

  const grade = async (service: ProjectFeedbackService) => {
    const asked = service.ask(project);
    await answer(LATEST, { workflow_runs: [run] });
    await answer(`${API}/actions/runs/7/jobs`, { jobs: [{ id: 9, steps: [{ name: 'Objetivo: Leer', conclusion: 'failure' }] }] });
    await answer(`${API}/check-runs/9/annotations?per_page=50`, []);
    await asked;
  };

  beforeEach(() => {
    forget();
    now = '2026-12-30T10:00:00.000Z';
  });

  afterEach(() => {
    http.verify();
    forget();
  });

  it('remembers the last answer after reopening the app', async () => {
    await grade(start());

    expect(start().of(project)?.kind).toBe('graded');
  });

  it('does not trust a run that the original tests did not grade', async () => {
    const service = start();
    const own: ProjectRef = { ...project, grader: 'octocat/base' };
    const asked = service.ask({ ...own, repo: 'octocat/hello' });
    await answer(LATEST, { workflow_runs: [{ ...run, conclusion: 'success', referenced_workflows: [] }] });
    await asked;

    expect(service.of(own)?.kind).toBe('ungraded');
    expect(TestBed.inject(ProjectStatusService).of(own)).not.toBe('passed');
  });

  it('does not ask for the details of a run that it already knows', async () => {
    const service = start();
    await grade(service);

    const asked = service.ask(project);
    await answer(LATEST, { workflow_runs: [run] });
    await asked;

    expect(service.of(project)?.kind).toBe('graded');
  });

  it('asks on its own at most every two minutes', async () => {
    const service = start();
    const first = service.refresh(project);
    await answer(LATEST, { workflow_runs: [] });
    await first;

    await service.refresh(project);
    http.expectNone(LATEST);

    now = '2026-12-30T10:02:00.000Z';
    const later = service.refresh(project);
    await answer(LATEST, { workflow_runs: [] });
    await later;
  });

  it('keeps the last answer when GitHub refuses or there is no connection', async () => {
    const service = start();
    await grade(service);

    let asked = service.ask(project);
    http.expectOne(LATEST).flush(null, { status: 403, statusText: 'Forbidden' });
    await asked;
    expect(service.problem(project)).toBe('refused');

    asked = service.ask(project);
    http.expectOne(LATEST).error(new ProgressEvent('error'));
    await asked;
    expect(service.problem(project)).toBe('offline');
    expect(service.of(project)?.kind).toBe('graded');
  });
});
