import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ContentIndex } from '../../content/content.model';
import { indexFixture, indexWithProjectFixture } from '../../content/content.fixtures';
import { CardState } from '../../review/leitner';
import { PROJECT_STATUS_STORAGE_KEY } from '../../project-status/project-status.service';
import { InMemoryReviewRepository, ReviewRepository } from '../../review/review.repository';
import { ReviewService } from '../../review/review.service';
import { TODAY } from '../../review/today';
import { STUDY_PATH_STORAGE_KEY } from '../../skills/study-path.service';
import { InMemoryStudyDaysRepository, StudyDaysRepository } from '../../study-days/study-days.repository';
import { StudyDaysService } from '../../study-days/study-days.service';
import { STUDY_PLAN_STORAGE_KEY } from '../../today/study-plan.service';
import { RoadmapPage } from './roadmap.page';

const answered = (...ids: string[]): CardState[] => ids.map((questionId) => ({ questionId, box: 1, due: '2026-11-01' }));

describe('RoadmapPage', () => {
  let http: HttpTestingController;

  /** Opens the page with these review cards stored and responds index.json with `index`. */
  const open = async (
    cards: CardState[] = [],
    index: ContentIndex | null = indexFixture,
    days: string[] = [],
    github?: (request: TestRequest) => void,
  ) => {
    localStorage.removeItem(PROJECT_STATUS_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '', component: RoadmapPage }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ReviewRepository, useValue: new InMemoryReviewRepository(cards) },
        { provide: StudyDaysRepository, useValue: new InMemoryStudyDaysRepository(days) },
        // Wednesday of the first week of the trial.
        { provide: TODAY, useValue: () => '2026-11-04' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    await TestBed.inject(ReviewService).ready;
    await TestBed.inject(StudyDaysService).ready;
    const harness = await RouterTestingHarness.create('/');
    const request = http.expectOne('content/index.json');
    if (index) request.flush(index);
    else request.flush(null, { status: 404, statusText: 'Not Found' });
    if (github) {
      await vi.waitFor(() => github(http.expectOne((r) => r.url.startsWith('https://api.github.com/'))));
    }
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  afterEach(() => {
    http.verify();
    [STUDY_PLAN_STORAGE_KEY, STUDY_PATH_STORAGE_KEY].forEach((key) => localStorage.removeItem(key));
  });

  it('lists every phase with its modules', async () => {
    const text = (await open()).textContent ?? '';

    expect(text).toContain('0. Arranque');
    expect(text).toContain('1. Fundamentos');
    expect(text).toContain('Java esencial');
    expect(text).toContain('HTTP y APIs a fondo');
  });

  it('links available modules and marks the rest as coming soon', async () => {
    const page = await open();

    const links = Array.from(page.querySelectorAll('a.row'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/m/curso-0-java']);
    expect(page.textContent).toContain('Próximamente');
  });

  it('pluralizes the lesson count', async () => {
    const [phase] = indexFixture.phases;
    const single = { ...phase.modules[0], lessons: phase.modules[0].lessons.slice(0, 1) };
    const page = await open([], { ...indexFixture, phases: [{ ...phase, modules: [single] }] });

    const row = page.querySelector('a.row')!;
    expect(row.querySelector('.sub')?.textContent?.trim()).toBe('0 de 1 lección');
    expect(row.querySelector('.aside')?.textContent?.trim()).toBe('15 h');
  });

  it('numbers modules by phase, as in the roadmap', async () => {
    const page = await open();

    const codes = Array.from(page.querySelectorAll('.row .index')).map((e) => e.textContent?.trim());
    expect(codes).toEqual(['0.1', '1.1']);
  });

  it('shows how many lessons of each module are completed', async () => {
    const page = await open(answered('java-hoy-1', 'java-hoy-2'));

    expect(page.querySelector('a.row .sub')?.textContent?.trim()).toBe('1 de 2 lecciones');
  });

  const steps = (page: Element) =>
    Array.from(page.querySelectorAll('app-today-card a.step')).map((a) => [a.getAttribute('href'), a.classList.contains('primary')]);

  it('plans today with a single main action, and adapts it to the minutes', async () => {
    const page = await open(answered('java-hoy-1', 'java-hoy-2'));

    expect(steps(page)).toEqual([
      ['/repaso', true],
      ['/m/curso-0-java/tipos', false],
    ]);
    page.querySelector<HTMLInputElement>('app-today-card input')!.click();
    await vi.waitFor(() => expect(page.querySelector('app-today-card label.chosen')?.textContent).toContain('15 min'));
    expect(steps(page).length).toBe(2);
  });

  it('says so when nothing is left', async () => {
    const page = await open(
      answered('java-hoy-1', 'java-hoy-2', 'tipos-1', 'tipos-2').map((card) => ({ ...card, due: '2026-12-01' })),
    );

    expect(steps(page)).toEqual([]);
    expect(page.querySelector('app-today-card')?.textContent).toContain('No te queda nada pendiente');
  });

  it('closes the day once its minutes are used', async () => {
    localStorage.setItem(STUDY_PLAN_STORAGE_KEY, JSON.stringify({ weeklyGoal: 3, minutes: 15 }));
    const updatedAt = new Date(2026, 10, 4, 12).toISOString();
    const page = await open(answered('java-hoy-1', 'java-hoy-2').map((card) => ({ ...card, due: '2026-11-05', updatedAt })));

    expect(steps(page)).toEqual([]);
    expect(page.querySelector('app-today-card')?.textContent).toContain('Plan de hoy cumplido');
    expect(page.textContent).toContain('de 3 días esta semana');
  });

  it('welcomes whoever has not answered anything yet', async () => {
    const page = await open();

    expect(page.querySelector('app-today-card')).toBeNull();
    expect(page.querySelector('.welcome a.primary')?.getAttribute('href')).toBe('/m/curso-0-java/java-hoy');
    expect(page.querySelector('.welcome a[href="/guia/como-estudiar"]')).not.toBeNull();
  });

  it('leaves out the modules of the other path, without renumbering the rest', async () => {
    localStorage.setItem(STUDY_PATH_STORAGE_KEY, 'product');
    const [first, second] = indexFixture.phases;
    const phase = { ...second, modules: [{ ...second.modules[0], id: 'x', title: 'Solo FDE', track: 'fde' as const }, ...second.modules] };
    const page = await open([], { ...indexFixture, phases: [first, phase] });

    expect(page.textContent).not.toContain('Solo FDE');
    expect(page.querySelector('.summary')?.textContent).toContain('2 módulos, 30 horas');
    expect(page.querySelector('.unavailable .index')?.textContent?.trim()).toBe('1.2');
  });

  it('shows the streak and the study days of this week', async () => {
    const page = await open([], indexFixture, ['2026-11-02', '2026-11-03', '2026-11-04']);

    expect(page.querySelector('.study-summary')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Racha: 3 días · 3 de 5 días esta semana',
    );
    const days = Array.from(page.querySelectorAll('.week li'));
    expect(days.map((d) => d.classList.contains('studied'))).toEqual([true, true, true, false, false, false, false]);
    expect(days.map((d) => d.classList.contains('today'))).toEqual([false, false, true, false, false, false, false]);
    expect(days[0].getAttribute('aria-label')).toBe('Lunes: estudiado');
    expect(days[3].getAttribute('aria-label')).toBe('Jueves: sin estudiar');
  });

  it('pluralizes a one-day streak', async () => {
    const page = await open([], indexFixture, ['2026-11-04']);

    expect(page.querySelector('.study-summary')?.textContent).toContain('Racha: 1 día ·');
  });

  it('marks a module as passed when its project tests pass', async () => {
    const page = await open([], indexWithProjectFixture, [], (request) => request.flush({ total_count: 1 }));

    expect(page.querySelector('a.row .passed')?.textContent).toContain('Superado');
  });

  it('does not mark the module while the project tests fail', async () => {
    const page = await open([], indexWithProjectFixture, [], (request) => request.flush({ total_count: 0 }));

    expect(page.querySelector('.passed')).toBeNull();
  });

  it('does not mark the module when offline', async () => {
    const page = await open([], indexWithProjectFixture, [], (request) => request.error(new ProgressEvent('error')));

    expect(page.querySelector('.passed')).toBeNull();
    expect(page.textContent).toContain('Java esencial');
  });

  it('shows an error message when the content cannot be loaded', async () => {
    const page = await open([], null);

    expect(page.textContent).toContain('No se pudo cargar el contenido');
  });
});
