---
id: rutas-y-formularios
title: "Rutas, permisos y formularios en Angular"
minutes: 9
sources:
  - https://angular.dev/guide/routing/testing
  - https://angular.dev/guide/forms/signals/testing
---
## Por qué importa

Abres el enlace de una reparación, que te han pasado por correo. Como no has entrado, el taller te manda a la pantalla de entrada. Entras y acabas en la portada: el enlace se ha perdido. Cada pantalla, por separado, funciona. Lo roto es el camino entre ellas.

## Idea central

**Rutas.** `RouterTestingHarness` navega a una dirección y te da lo que se ha pintado. Con él se prueban juntos la ruta, su parámetro y el *guard*:

```ts
async function open(url: string, signedIn: boolean) {
  TestBed.configureTestingModule({
    providers: [Session, provideRouter(routes, withComponentInputBinding())],
  });
  TestBed.inject(Session).signedIn.set(signedIn);
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  return harness;
}

it('asks who you are, and remembers where you were going', async () => {
  const harness = await open('/repairs/7', false);

  expect(harness.routeNativeElement?.textContent).toContain('Entrar');
  expect(TestBed.inject(Router).url).toBe('/login?next=%2Frepairs%2F7');
});
```

Usa **tus** rutas, las de la aplicación, y no unas escritas para el test: así compruebas que el *guard* está puesto donde debe. Un *guard* perfecto que nadie ha puesto en la ruta no protege nada.

Casos que merecen un test: quien no ha entrado, quien ha entrado, la vuelta a donde iba, una dirección que no existe y un parámetro que no vale.

Recuerda que un *guard* es comodidad. Quien protege es el servidor, y su test es otro.

**Formularios.** Separa las reglas de la pantalla:

- **Las reglas** (obligatorio, mínimo, un campo que depende de otro) se prueban sin pintar nada. Un formulario de signals necesita un *injector*:

```ts
const repair = form(
  signal({ bike: 'Roja', hours: 0 }),
  (p) => { min(p.hours, 1); },
  { injector: TestBed.inject(Injector) },
);
expect(repair.hours().errors()).toEqual([expect.objectContaining({ kind: 'min' })]);
```

- **Lo que ve la persona** se prueba en el componente: cuándo aparece el mensaje, si está junto a su campo, qué pasa al enviar.

```ts
const bike = page.querySelector<HTMLInputElement>('#bike')!;
expect(page.querySelector('[role=alert]')).toBeNull(); // Aún no has tocado nada

bike.dispatchEvent(new Event('blur'));                 // Sales del campo sin escribir
await fixture.whenStable();
expect(page.querySelector('[role=alert]')?.textContent).toContain('Di qué bici es');
```

**Del envío, prueba:** que con errores no se pide nada (`http.expectNone('/api/repairs')`), que lo que se manda es lo escrito, que un error que devuelve el servidor sale en su campo y que **no se pierde lo escrito** si falla.

**Interceptores.** Se prueban registrándolos con `provideHttpClient(withInterceptors([…]))` y `provideHttpClientTesting()`: haces una petición cualquiera y miras qué salió, o qué hizo la aplicación ante un `401`.

## Error típico

Llamar al *guard* como si fuera una función y comprobar que devuelve `false`. Pasa aunque no esté en ninguna ruta.

Una IA crea un `Router` de mentira con `navigate: vi.fn()` y comprueba que se llamó. No sabe si la dirección existe. El *router* de verdad en los tests es rápido: úsalo.

## Fuentes

- [Angular: probar rutas](https://angular.dev/guide/routing/testing)
- [Angular: probar formularios de signals](https://angular.dev/guide/forms/signals/testing)
