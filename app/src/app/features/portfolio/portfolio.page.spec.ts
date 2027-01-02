import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { indexWithProjectFixture } from '../../content/content.fixtures';
import { ContentIndex } from '../../content/content.model';
import { DeliveriesService } from '../../evidence/deliveries.service';
import { PortfolioService } from '../../portfolio/portfolio.service';

const index: ContentIndex = structuredClone(indexWithProjectFixture);
delete index.phases[0].modules[0].project!.tests;

describe('PortfolioPage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  const open = async (delivered: boolean) => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    if (delivered) {
      TestBed.inject(DeliveriesService).save('curso-0-java', { url: 'https://github.com/ada/x/tree/main', on: '2027-01-01', missing: 0 });
    }
    const harness = await RouterTestingHarness.create('/portfolio');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('content/index.json').flush(index);
    await harness.fixture.whenStable();
    const page = harness.routeNativeElement!;
    const click = async (text: string) => {
      [...page.querySelectorAll('button')].find((button) => button.textContent!.includes(text))!.click();
      await harness.fixture.whenStable();
    };
    return { page, http, click, harness };
  };

  it('offers nothing without evidence', async () => {
    const { page } = await open(false);
    expect(page.textContent).toContain('tu primer proyecto');
    expect(page.querySelector('input')).toBeNull();
  });

  it('includes only what is chosen, and is downloaded after seeing it', async () => {
    const { page, harness, click } = await open(true);
    expect(page.textContent).toContain('Elige al menos un proyecto');
    page.querySelector<HTMLInputElement>('.exercise input[type=checkbox]')!.click();
    await harness.fixture.whenStable();
    expect(page.textContent).toContain('Falta tu nombre, el problema de «Importador de tickets».');
    const portfolio = TestBed.inject(PortfolioService);
    portfolio.change({ name: 'Ada' });
    portfolio.changeEntry('curso-0-java', { problem: 'Un CSV con errores.' });
    await harness.fixture.whenStable();
    expect(page.textContent).not.toContain('Descargar');
    await click('Ver la página');
    expect(page.textContent).toContain('Descargar');
    const frame = page.querySelector('iframe')!;
    expect(frame.getAttribute('sandbox')).toBe('');
    expect(frame.srcdoc).toContain('Un CSV con errores.');
    expect(frame.srcdoc).toContain('Comprobado por mí');
  });

  it('brings the README without replacing what is written', async () => {
    const { page, harness, http, click } = await open(true);
    TestBed.inject(PortfolioService).changeEntry('curso-0-java', { included: true, problem: 'Mío.' });
    await harness.fixture.whenStable();
    await Promise.all([
      click('Traer textos'),
      Promise.resolve().then(() =>
        http.expectOne('https://api.github.com/repos/ada/x/readme?ref=main').flush('# X\n\nOtro.\n\n## Decisiones\n\nUna.'),
      ),
    ]);
    await harness.fixture.whenStable();
    expect(TestBed.inject(PortfolioService).entry('curso-0-java')).toMatchObject({ problem: 'Mío.', decision: 'Una.' });
    expect(page.textContent).toContain('Es un borrador');
  });
});
