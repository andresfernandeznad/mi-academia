import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { briefFixture, indexWithProjectFixture } from '../../content/content.fixtures';
import { Interview } from '../../content/content.model';

const criterion = (text: string, available: boolean) => ({ text, module: { id: 'http-apis', title: 'HTTP', available } });
const interviews: Interview[] = (['full-stack', 'product', 'fde'] as const).map((path) => ({
  path,
  title: path,
  summary: 'Resumen.',
  rounds: [{ title: 'Ronda', minutes: 10, ask: 'Pregunta.', criteria: [criterion('Uno.', true), criterion('Dos.', false), criterion('Tres.', true)] }],
}));

describe('InterviewPage', () => {
  beforeEach(() => localStorage.clear());

  it('ends with the criteria that were not met and where to learn them', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    const harness = await RouterTestingHarness.create('/entrevistas');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('content/index.json').flush(indexWithProjectFixture);
    http.expectOne('content/entrevistas.json').flush(interviews);
    // The resource values settle in a microtask, and only then the guide of the project is asked for.
    await Promise.resolve();
    TestBed.tick();
    http.expectOne('content/curso-0-java/proyecto.json').flush(briefFixture);
    http.match((request) => request.url.includes('api.github.com')).forEach((request) => request.flush({ total_count: 0, workflow_runs: [] }));
    await harness.fixture.whenStable();
    const page = harness.routeNativeElement!;
    expect(page.textContent).toContain('Copiar el guion');

    page.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    await harness.fixture.whenStable();
    [...page.querySelectorAll('button')].find((button) => button.textContent!.includes('puntos débiles'))!.click();
    await harness.fixture.whenStable();
    const rows = [...page.querySelectorAll('li.row')].map((row) => row.textContent);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('próximamente');
    expect(page.querySelector('li.row a')?.getAttribute('href')).toBe('/m/http-apis');
  });
});
