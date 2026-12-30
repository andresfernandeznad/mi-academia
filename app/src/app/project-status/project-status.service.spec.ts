import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectRef } from '../content/content.model';
import { NOW } from '../review/today';
import { PROJECT_STATUS_STORAGE_KEY, ProjectStatusService } from './project-status.service';

const project: ProjectRef = { repo: 'octocat/hello', workflow: 'curso-0.yml', branch: 'curso-0' };
const URL =
  'https://api.github.com/repos/octocat/hello/actions/workflows/curso-0.yml/runs?status=success&event=push&per_page=1';

describe('ProjectStatusService', () => {
  let http: HttpTestingController;
  let now: string;

  /** A fresh service, as after reopening the app: only localStorage survives. */
  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: NOW, useValue: () => now }],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(ProjectStatusService);
  };

  beforeEach(() => {
    localStorage.removeItem(PROJECT_STATUS_STORAGE_KEY);
    now = '2026-12-30T10:00:00.000Z';
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem(PROJECT_STATUS_STORAGE_KEY);
  });

  it('is passed once a push run of the workflow has succeeded', () => {
    const service = start();
    service.check([project]);
    expect(service.of(project)).toBe('checking');

    http.expectOne(URL).flush({ total_count: 1, workflow_runs: [{}] });

    expect(service.of(project)).toBe('passed');
  });

  describe('in the repository of each learner', () => {
    const own: ProjectRef = { ...project, repo: 'ana/hello', grader: 'octocat/base' };
    const OWN_URL =
      'https://api.github.com/repos/ana/hello/actions/workflows/curso-0.yml/runs?status=success&event=push&per_page=20';
    const runGradedBy = (path: string) => ({ referenced_workflows: [{ path }] });

    it('is passed when the original tests succeeded', () => {
      const service = start();
      service.check([own]);
      http.expectOne(OWN_URL).flush({
        total_count: 2,
        workflow_runs: [runGradedBy('ana/hello/.github/workflows/g.yml@main'), runGradedBy('Octocat/base/.github/workflows/g.yml@grader')],
      });

      expect(service.of(own)).toBe('passed');
    });

    it('is not passed by a success of any other workflow', () => {
      const service = start();
      service.check([own]);
      http.expectOne(OWN_URL).flush({
        total_count: 2,
        workflow_runs: [{ referenced_workflows: [] }, runGradedBy('octocat/base-falsa/.github/workflows/g.yml@main')],
      });

      expect(service.of(own)).toBe('pending');
    });

    it('asks nothing while nobody has said whose repository it is', () => {
      const service = start();
      const unknown = { ...own, repo: 'hello' };
      service.check([unknown]);

      expect(service.of(unknown)).toBe('pending');
    });
  });

  it('is pending while no run has succeeded', () => {
    const service = start();
    service.check([project]);
    http.expectOne(URL).flush({ total_count: 0, workflow_runs: [] });

    expect(service.of(project)).toBe('pending');
  });

  it('is unknown when offline', () => {
    const service = start();
    service.check([project]);
    http.expectOne(URL).error(new ProgressEvent('error'));

    expect(service.of(project)).toBe('unknown');
  });

  it('keeps a passed project offline and never asks again, even after reopening the app', () => {
    const first = start();
    first.check([project]);
    http.expectOne(URL).flush({ total_count: 3 });

    now = '2027-06-01T10:00:00.000Z';
    const reopened = start();
    reopened.check([project]);

    http.expectNone(URL);
    expect(reopened.of(project)).toBe('passed');
  });

  it('asks about a pending project at most every 10 minutes', () => {
    const first = start();
    first.check([project]);
    http.expectOne(URL).flush({ total_count: 0 });

    now = '2026-12-30T10:09:59.000Z';
    const reopened = start();
    reopened.check([project]);
    http.expectNone(URL);
    expect(reopened.of(project)).toBe('pending');

    now = '2026-12-30T10:10:00.000Z';
    reopened.check([project]);
    http.expectOne(URL).flush({ total_count: 1 });
    expect(reopened.of(project)).toBe('passed');
  });

  it('does not send a second request while one is running', () => {
    const service = start();
    service.check([project]);
    service.check([project]);

    http.expectOne(URL).flush({ total_count: 0 });
  });

  for (const status of [403, 429]) {
    it(`is unknown when the API limit is exhausted (${status}) and waits before asking again`, () => {
      const service = start();
      service.check([project]);
      http.expectOne(URL).flush(null, { status, statusText: 'rate limit exceeded' });
      expect(service.of(project)).toBe('unknown');

      service.check([project]);
      http.expectNone(URL);
    });
  }

  it('asks again as soon as the connection returns', () => {
    const service = start();
    service.check([project]);
    // The Angular service worker answers 504 for requests that fail while offline.
    http.expectOne(URL).flush(null, { status: 504, statusText: 'Gateway Timeout' });
    expect(service.of(project)).toBe('unknown');

    window.dispatchEvent(new Event('online'));

    http.expectOne(URL).flush({ total_count: 1 });
    expect(service.of(project)).toBe('passed');
  });

  it('is unknown when the answer does not have the expected shape', () => {
    const service = start();
    service.check([project]);
    http.expectOne(URL).flush({ message: 'surprise' });

    expect(service.of(project)).toBe('unknown');
  });

  it('ignores corrupt stored data', () => {
    for (const stored of ['{not json', 'null', '{"octocat/hello/curso-0.yml":{"status":"nope"}}']) {
      localStorage.setItem(PROJECT_STATUS_STORAGE_KEY, stored);
      const service = start();
      service.check([project]);
      http.expectOne(URL).flush({ total_count: 0 });
      expect(service.of(project)).toBe('pending');
    }
  });

  it('gives up when GitHub does not answer', () => {
    vi.useFakeTimers();
    try {
      const service = start();
      service.check([project]);
      const request = http.expectOne(URL);
      vi.advanceTimersByTime(10_000);

      expect(request.cancelled).toBe(true);
      expect(service.of(project)).toBe('unknown');
    } finally {
      vi.useRealTimers();
    }
  });
});
