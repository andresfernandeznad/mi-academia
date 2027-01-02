import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { Simulation } from '../../content/content.model';

const simulation: Simulation = {
  id: 'caida',
  kind: 'incident',
  title: 'Una caída',
  minutes: 30,
  modules: [],
  situation: '<p>Son las 10.</p>',
  steps: [
    { exhibits: [{ title: 'Log', text: '504' }], question: { id: 's1', type: 'design-decision', prompt: '¿Primero?', options: ['Parar', 'Mirar'], answer: 0, explanation: '.' } },
    { intro: '<p>10:12</p>', exhibits: [], question: { id: 's2', type: 'quiz', prompt: '¿Después?', options: ['Sí'], answer: 0, explanation: '.' } },
  ],
  debrief: '<p>Parar primero.</p>',
  lessons: [{ module: 'http', lesson: 'etag', title: 'ETag' }],
};

describe('SimulationPage', () => {
  const open = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    const harness = await RouterTestingHarness.create(url);
    TestBed.inject(HttpTestingController).expectOne('content/simulacros.json').flush([simulation]);
    await harness.fixture.whenStable();
    const page = harness.routeNativeElement!;
    const click = async (text: string) => {
      [...page.querySelectorAll('button')].find((button) => button.textContent!.includes(text))!.click();
      await harness.fixture.whenStable();
    };
    return { page, click };
  };

  it('shows each step after the one before, and the reasoning at the end', async () => {
    const { page, click } = await open('/simulacros/caida');
    expect(page.textContent).toContain('504');
    expect(page.textContent).not.toContain('10:12');
    await click('Mirar');
    expect(page.textContent).toContain('10:12');
    expect(page.textContent).not.toContain('Parar primero.');
    await click('Sí');
    expect(page.textContent).toContain('Parar primero.');
    expect(page.textContent).toContain('Revisa el paso 1:');
    expect(page.querySelector('a.row')?.getAttribute('href')).toBe('/m/http/etag');
  });

  it('says so when it does not exist', async () => {
    expect((await open('/simulacros/nada')).page.textContent).toContain('no existe');
  });
});
