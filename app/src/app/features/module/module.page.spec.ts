import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { indexFixture, indexWithProjectFixture, projectFixture } from '../../content/content.fixtures';
import { DELIVERIES_STORAGE_KEY } from '../../evidence/deliveries.service';
import { CardState } from '../../review/leitner';
import { InMemoryReviewRepository, ReviewRepository } from '../../review/review.repository';
import { ReviewService } from '../../review/review.service';
import { PROJECT_STATUS_STORAGE_KEY } from '../../project-status/project-status.service';
import { ModulePage } from './module.page';

const answered = (...ids: string[]): CardState[] => ids.map((questionId) => ({ questionId, box: 1, due: '2026-11-01' }));

describe('ModulePage', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  /** `github` answers the project check; without it, the index has no project. */
  const open = async (url: string, cards: CardState[] = [], github?: (request: TestRequest) => void, index = indexFixture) => {
    localStorage.removeItem(PROJECT_STATUS_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'm/:moduleId', component: ModulePage }], withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ReviewRepository, useValue: new InMemoryReviewRepository(cards) },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    await TestBed.inject(ReviewService).ready;
    harness = await RouterTestingHarness.create(url);
    http.expectOne('content/index.json').flush(github ? indexWithProjectFixture : index);
    if (github) {
      await vi.waitFor(() => github(http.expectOne((request) => request.url.startsWith('https://api.github.com/'))));
    }
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  afterEach(() => http.verify());

  it('marks completed lessons and shows the module progress', async () => {
    const page = await open('/m/curso-0-java', answered('java-hoy-1', 'java-hoy-2', 'tipos-1'));

    const rows = Array.from(page.querySelectorAll('ol a.row'));
    expect(rows.map((row) => row.classList.contains('done'))).toEqual([true, false]);
    expect(rows[0].textContent).toContain('Completada');
    expect(page.querySelector('.progress-label')?.textContent?.trim()).toBe('1 de 2 lecciones completadas');
  });

  it('shows the module title, description and lessons in order', async () => {
    const page = await open('/m/curso-0-java');

    expect(page.querySelector('h1')?.textContent).toContain('Java esencial');
    expect(page.textContent).toContain('Repaso de Java moderno.');
    const links = Array.from(page.querySelectorAll('ol a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/m/curso-0-java/java-hoy', '/m/curso-0-java/tipos']);
    expect(links[0].textContent).toContain('8 min');
  });

  const project = (page: Element) => page.querySelector('.project');

  it('marks the module as passed when the project tests pass', async () => {
    const page = await open('/m/curso-0-java', [], (request) => request.flush({ total_count: 1 }));

    expect(page.querySelector('.passed')?.textContent).toContain('Superado');
  });

  it('names the project, says that it is done outside the app and links to its page', async () => {
    const page = await open('/m/curso-0-java', [], (request) => request.flush({ total_count: 0 }));

    expect(project(page)?.textContent).toContain('Importador de tickets');
    expect(project(page)?.textContent).toContain('fuera de la app · 3–6 h');
    expect(project(page)?.textContent).toContain('0 de 3 objetivos');
    expect(project(page)?.querySelector('a')?.getAttribute('href')).toBe('/m/curso-0-java/proyecto');
    expect(page.querySelector('.passed')).toBeNull();
  });

  it('counts the tested objectives as done once the project passed', async () => {
    const page = await open('/m/curso-0-java', [], (request) => request.flush({ total_count: 1 }));

    expect(project(page)?.textContent).toContain('2 de 3 objetivos');
  });

  it('links to the workshop of the module', async () => {
    const [first, ...rest] = indexFixture.phases;
    const { tests: _, ...workshop } = projectFixture;
    const index = { ...indexFixture, phases: [{ ...first, modules: [{ ...first.modules[0], project: workshop, workshop }] }, ...rest] };
    const page = await open('/m/curso-0-java', [], undefined, index);

    expect(page.querySelector('.workshop a')?.getAttribute('href')).toBe('/m/curso-0-java/taller');
    expect(page.querySelector('.workshop')?.textContent).toContain('Taller');
  });

  it('shows no project section when the module has none', async () => {
    expect(project(await open('/m/curso-0-java'))).toBeNull();
  });

  it('shows the challenge a month after delivering a project without tests', async () => {
    const { tests: _, ...project } = projectFixture;
    const [first, ...rest] = indexFixture.phases;
    const challenge = { title: 'Cuotas', time: '1 h', objectives: [] };
    const index = { ...indexFixture, phases: [{ ...first, modules: [{ ...first.modules[0], project, challenge }] }, ...rest] };
    const url = 'https://github.com/ana/x';
    localStorage.setItem(DELIVERIES_STORAGE_KEY, JSON.stringify({ 'curso-0-java': { url, on: '2026-10-01', missing: 0 } }));
    const page = await open('/m/curso-0-java', [], undefined, index);
    localStorage.removeItem(DELIVERIES_STORAGE_KEY);

    expect(page.textContent).toContain('valorado por ti');
    expect(page.querySelector('.challenge a')?.getAttribute('href')).toBe('/m/curso-0-java/reto');
  });

  it('tells the user when the module does not exist', async () => {
    const page = await open('/m/no-existe');

    expect(page.textContent).toContain('Ese módulo no existe');
  });
});
