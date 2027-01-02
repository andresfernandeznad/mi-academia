import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { indexWithProjectFixture } from '../../content/content.fixtures';
import { Skill } from '../../content/content.model';
import { PROJECT_STATUS_STORAGE_KEY } from '../../project-status/project-status.service';
import { STUDY_PATH_STORAGE_KEY } from '../../skills/study-path.service';

const skills: Skill[] = [
  {
    id: 'backend',
    title: 'Backend',
    levels: { 'full-stack': 'core', product: 'core', fde: 'core' },
    modules: ['curso-0-java', 'http-apis'],
  },
  { id: 'java', title: 'Java', levels: { 'full-stack': 'core', product: 'none', fde: 'helpful' }, modules: ['curso-0-java'] },
];

describe('SkillsPage', () => {
  let harness: RouterTestingHarness;
  const forget = () => [PROJECT_STATUS_STORAGE_KEY, STUDY_PATH_STORAGE_KEY].forEach((key) => localStorage.removeItem(key));
  const text = (element: Element | null | undefined) => element?.textContent?.replace(/\s+/g, ' ').trim();

  const open = async (successes: number) => {
    localStorage.setItem(STUDY_PATH_STORAGE_KEY, 'full-stack');
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create('/competencias');
    http.expectOne('content/index.json').flush(indexWithProjectFixture);
    http.expectOne('content/competencias.json').flush(skills);
    await vi.waitFor(() =>
      http.expectOne((r) => r.url.startsWith('https://api.github.com/')).flush({ total_count: successes }),
    );
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  beforeEach(forget);
  afterEach(forget);

  it('links each proof and keeps the rest pending', async () => {
    const page = await open(1);
    const [backend, java] = Array.from(page.querySelectorAll('.skill'));

    expect(text(page.querySelector('.total'))).toBe('1 de 2 habilidades imprescindibles demostradas');
    expect(text(backend.querySelector('.state'))).toContain('En parte: 1 de 2 módulos');
    expect(text(java.querySelector('.state'))).toContain('Demostrada');
    expect(java.querySelector('a.proof')?.getAttribute('href')).toContain('https://github.com/octocat/hello/actions/workflows/curso-0.yml');
    expect(text(backend)).toContain('Próximamente');
  });

  it('sends to the exercise when nothing is proven', async () => {
    const page = await open(0);

    expect(text(page.querySelector('.total'))).toBe('0 de 2 habilidades imprescindibles demostradas');
    expect(page.querySelector('.skill a')?.getAttribute('href')).toBe('/m/curso-0-java/proyecto');
  });

  it('changes what is needed with the path, and remembers it', async () => {
    const page = await open(0);
    page.querySelector<HTMLInputElement>('input[value="fde"]')!.click();
    await harness.fixture.whenStable();

    expect(text(page.querySelector('.total'))).toBe('0 de 1 habilidades imprescindibles demostradas');
    expect(localStorage.getItem(STUDY_PATH_STORAGE_KEY)).toBe('fde');
  });
});
