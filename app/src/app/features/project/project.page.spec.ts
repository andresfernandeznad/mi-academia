import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { briefFixture, indexFixture, indexWithProjectFixture } from '../../content/content.fixtures';
import { PROJECT_STATUS_STORAGE_KEY } from '../../project-status/project-status.service';

describe('ProjectPage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  // The real routes: "proyecto" must win over the lesson route.
  beforeEach(() => {
    localStorage.removeItem(PROJECT_STATUS_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const open = async (totalCount: number) => {
    harness = await RouterTestingHarness.create('/m/curso-0-java/proyecto');
    http.expectOne('content/index.json').flush(indexWithProjectFixture);
    http.expectOne('content/curso-0-java/proyecto.json').flush(briefFixture);
    await vi.waitFor(() =>
      http.expectOne((request) => request.url.startsWith('https://api.github.com/')).flush({ total_count: totalCount }),
    );
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  it('shows the brief with a link back to its module', async () => {
    const page = await open(0);

    expect(page.querySelector('h1')?.textContent).toContain('Importador de tickets');
    expect(page.querySelector('article h2')?.textContent).toBe('Cómo empezar');
    expect(page.querySelector('article pre code')?.textContent).toBe('mvn test');
    expect(page.querySelector('a.back')?.getAttribute('href')).toBe('/m/curso-0-java');
  });

  it('shows whether the tests pass, with a link to the runs', async () => {
    const page = await open(0);

    expect(page.querySelector('[role="status"]')?.textContent).toContain('Tests pendientes');
    expect(page.querySelector('a.runs')?.getAttribute('href')).toBe(
      'https://github.com/octocat/hello/actions/workflows/curso-0.yml',
    );
  });

  it('shows the project as passed once its tests pass', async () => {
    const page = await open(1);

    expect(page.querySelector('.passed')?.textContent).toContain('Superado');
  });

  it('tells the user when the module has no project', async () => {
    harness = await RouterTestingHarness.create('/m/curso-0-java/proyecto');
    http.expectOne('content/index.json').flush(indexFixture);
    http.expectOne('content/curso-0-java/proyecto.json').flush(null, { status: 404, statusText: 'Not Found' });
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement!.textContent).toContain('Este módulo no tiene proyecto');
    expect(harness.routeNativeElement!.querySelector('a.back')?.getAttribute('href')).toBe('/m/curso-0-java');
  });
});
