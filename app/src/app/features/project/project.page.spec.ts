import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { briefFixture, indexFixture, indexWithProjectFixture } from '../../content/content.fixtures';
import { OBJECTIVES_STORAGE_KEY } from '../../exercises/objectives.service';
import { PROJECT_FEEDBACK_STORAGE_KEY } from '../../project-status/project-feedback.service';
import { LEARNER_REPO_STORAGE_KEY } from '../../project-status/learner-repo.service';
import { PROJECT_STATUS_STORAGE_KEY } from '../../project-status/project-status.service';

const API = 'https://api.github.com/repos/octocat/hello';
const STATUS = `${API}/actions/workflows/curso-0.yml/runs?status=success&event=push&per_page=1`;
const LATEST = `${API}/actions/workflows/curso-0.yml/runs?branch=curso-0&event=push&per_page=1`;

const run = { id: 7, html_url: 'https://github.com/x', status: 'completed', conclusion: 'failure', updated_at: 'a' };

describe('ProjectPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const forget = () =>
    [PROJECT_STATUS_STORAGE_KEY, PROJECT_FEEDBACK_STORAGE_KEY, OBJECTIVES_STORAGE_KEY].forEach((key) =>
      localStorage.removeItem(key),
    );

  // The real routes: "proyecto" must win over the lesson route.
  beforeEach(() => {
    forget();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    forget();
  });

  const answer = (url: string, body: unknown) => vi.waitFor(() => http.expectOne(url).flush(body as object));

  /** Opens the page; GitHub answers with these runs of the learner's branch. */
  const open = async (runs: unknown[] = [], successes = 0) => {
    harness = await RouterTestingHarness.create('/m/curso-0-java/proyecto');
    http.expectOne('content/index.json').flush(indexWithProjectFixture);
    http.expectOne('content/curso-0-java/proyecto.json').flush(briefFixture);
    await answer(STATUS, { total_count: successes });
    await answer(LATEST, { workflow_runs: runs });
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  const answerFailure = async (steps: { name: string; conclusion: string }[], annotations: unknown[] = []) => {
    await answer(`${API}/actions/runs/7/jobs`, { jobs: [{ id: 9, steps }] });
    await answer(`${API}/check-runs/9/annotations?per_page=50`, annotations);
    await vi.waitFor(() => expect(harness.routeNativeElement!.textContent).not.toContain('Comprobando…'));
    await harness.fixture.whenStable();
  };

  const text = (element: Element | null | undefined) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const objectives = (page: Element) => Array.from(page.querySelectorAll('.goals li'));

  it('shows the brief around its objectives, with a link back to its module', async () => {
    const page = await open();

    expect(page.querySelector('h1')?.textContent).toContain('Importador de tickets');
    expect(page.querySelector('article pre code')?.textContent).toBe('mvn test');
    expect(objectives(page).length).toBe(3);
    expect(page.querySelector('article.after h2')?.textContent).toBe('Para tu portfolio');
    expect(page.querySelector('a.back')?.getAttribute('href')).toBe('/m/curso-0-java');
  });

  it('says how each objective is done and with what support', async () => {
    const page = await open();

    for (const objective of objectives(page)) {
      expect(text(objective.querySelector('.way'))).toBe('A mano, con la documentación oficial: dev.java');
    }
    // A link inside a label would also tick the objective.
    expect(page.querySelector('label a')).toBeNull();
  });

  it('explains what will happen before the first push', async () => {
    const page = await open();

    expect(text(page.querySelector('.summary'))).toContain('Todavía no hay ningún push en la rama curso-0');
    expect(text(page.querySelector('.summary'))).toContain('Siguiente: Leer prioridades.');
  });

  it('says what each objective passes and fails in the latest push, and what comes next', async () => {
    const page = await open([run]);
    await answerFailure(
      [
        { name: 'Compile', conclusion: 'success' },
        { name: 'Objetivo: Leer prioridades', conclusion: 'success' },
        { name: 'Objetivo: Importar', conclusion: 'failure' },
      ],
      [
        { title: 'Importar | TicketImporterTest.skipsTheHeader', message: 'expected: 1' },
        { title: null, message: 'Process completed with exit code 1.' },
      ],
    );

    const [read, imports] = objectives(page);
    expect(text(read)).toContain('Cumplido');
    expect(text(imports)).toContain('No pasa todavía');
    expect(text(imports.querySelector('details'))).toBe('Qué falla: 1 test TicketImporterTest.skipsTheHeaderexpected: 1');
    expect(text(page.querySelector('.count'))).toBe('1 de 3 objetivos');
    expect(text(page.querySelector('.summary'))).toContain('Siguiente: Importar.');
  });

  it('says that the code does not compile when no objective could be graded', async () => {
    const page = await open([run]);
    await answerFailure([
      { name: 'Compile', conclusion: 'failure' },
      { name: 'Objetivo: Importar', conclusion: 'skipped' },
    ]);

    expect(text(page.querySelector('.summary'))).toContain('no compile');
  });

  it('asks GitHub again with the button', async () => {
    const page = await open([{ ...run, status: 'in_progress', conclusion: null }]);
    expect(text(page.querySelector('.summary'))).toContain('está ejecutando los tests');

    const button = Array.from(page.querySelectorAll('button')).find((b) => b.textContent?.includes('último push'))!;
    button.click();
    await answer(LATEST, { workflow_runs: [{ ...run, conclusion: 'success' }] });
    await answer(`${API}/actions/runs/7/jobs`, {
      jobs: [{ id: 9, steps: [{ name: 'Objetivo: Leer prioridades', conclusion: 'success' }] }],
    });
    await vi.waitFor(() => expect(page.querySelector('.count .passed')?.textContent).toContain('Superado'));

    expect(text(page.querySelector('.count'))).toContain('2 de 3 objetivos');
  });

  it('keeps the objectives that the learner ticks', async () => {
    const page = await open();

    page.querySelector<HTMLInputElement>('#objective-publicalo')!.click();
    await harness.fixture.whenStable();

    expect(text(page.querySelector('.count'))).toBe('1 de 3 objetivos');
    expect(JSON.parse(localStorage.getItem(OBJECTIVES_STORAGE_KEY)!)).toEqual({ 'curso-0-java': ['publicalo'] });

    page.querySelector<HTMLInputElement>('#objective-publicalo')!.click();
    await harness.fixture.whenStable();
    expect(text(page.querySelector('.count'))).toBe('0 de 3 objetivos');
  });

  it('tells the user when the module has no project', async () => {
    harness = await RouterTestingHarness.create('/m/curso-0-java/proyecto');
    http.expectOne('content/index.json').flush(indexFixture);
    http.expectOne('content/curso-0-java/proyecto.json').flush(null, { status: 404, statusText: 'Not Found' });
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement!.textContent).toContain('Este módulo no tiene ejercicio práctico');
    expect(harness.routeNativeElement!.querySelector('a.back')?.getAttribute('href')).toBe('/m/curso-0-java');
  });

  describe('when each learner has their own repository', () => {
    const OWN = 'https://api.github.com/repos/ana/hello/actions/workflows/curso-0.yml/runs';

    afterEach(() => localStorage.removeItem(LEARNER_REPO_STORAGE_KEY));

    const openOwn = async () => {
      const index = structuredClone(indexWithProjectFixture);
      index.phases[0].modules[0].project!.tests = { repo: 'hello', workflow: 'curso-0.yml', branch: 'curso-0', grader: 'octocat/base' };
      harness = await RouterTestingHarness.create('/m/curso-0-java/proyecto');
      http.expectOne('content/index.json').flush(index);
      http.expectOne('content/curso-0-java/proyecto.json').flush(briefFixture);
      await harness.fixture.whenStable();
      return harness.routeNativeElement!;
    };

    const save = async (page: Element, value: string) => {
      page.querySelector<HTMLInputElement>('#repo')!.value = value;
      page.querySelector<HTMLButtonElement>('.repo button')!.click();
      await harness.fixture.whenStable();
    };

    it('asks whose it is and then reads the results there', async () => {
      const page = await openOwn();
      await save(page, 'ana');
      await answer(`${OWN}?status=success&event=push&per_page=20`, { total_count: 0, workflow_runs: [] });
      await answer(`${OWN}?branch=curso-0&event=push&per_page=1`, { workflow_runs: [{ ...run, conclusion: 'success', referenced_workflows: [] }] });
      await vi.waitFor(() => expect(text(page.querySelector('.summary'))).toContain('no ha usado los tests originales'));

      expect(text(page.querySelector('.summary'))).toContain('Tu repositorio: ana/hello');
      expect(text(page.querySelector('.summary'))).not.toContain('Superado');
    });

    it('explains what to write when it is not a repository', async () => {
      const page = await openOwn();
      await save(page, 'no es un usuario');

      expect(text(page.querySelector('#repo-help'))).toContain('Escribe solo tu usuario');
    });
  });
});
