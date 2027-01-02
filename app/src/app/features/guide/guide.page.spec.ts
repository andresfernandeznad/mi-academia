import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';

describe('GuidePage', () => {
  const open = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    const harness = await RouterTestingHarness.create(url);
    TestBed.inject(HttpTestingController)
      .expectOne('content/guias.json')
      .flush([{ id: 'metodo', title: 'El método', summary: 'Por qué', html: '<p>Recordar</p>' }]);
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  it('lists the documents', async () => {
    const page = await open('/guia');
    expect(page.querySelector('a.row')?.getAttribute('href')).toBe('/guia/metodo');
  });

  it('shows one of them', async () => {
    const page = await open('/guia/metodo');
    expect(page.querySelector('h1')?.textContent).toBe('El método');
    expect(page.querySelector('.prose')?.textContent).toBe('Recordar');
  });

  it('says so when it does not exist', async () => {
    expect((await open('/guia/nada')).textContent).toContain('no existe');
  });
});
