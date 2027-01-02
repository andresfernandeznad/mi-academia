---
id: de-extremo-a-extremo
title: "Un viaje de extremo a extremo"
minutes: 8
sources:
  - https://playwright.dev/docs/best-practices
  - https://playwright.dev/docs/api-testing
  - https://playwright.dev/docs/trace-viewer
outside:
  open: "Una terminal en la carpeta «compensations/e2e» del ejercicio, con PostgreSQL en marcha."
  how: "Rompe a propósito tu test, por ejemplo cambiando el texto que busca, y ejecútalo. Al fallar, Playwright escribe la orden «npx playwright show-trace» con un fichero: ejecútala y recorre los pasos, las peticiones y cómo estaba la página en cada uno."
  learn: "A averiguar por qué falló un test que se ejecutó en otra máquina, sin repetirlo."
---
## Por qué importa

Todos los tests del taller están en verde, y la aplicación no arranca: el servidor publica la pantalla en una carpeta donde no está. Ninguna pieza está mal. Lo que está mal es la unión, y solo se ve con todo montado.

## Idea central

Un test de extremo a extremo usa la aplicación **como una persona**: navegador de verdad, servidor de verdad, base de datos de verdad. Responde a una pregunta: **¿está todo conectado?**

Como es lento y se rompe por cualquier cosa, se eligen pocos viajes, los que pararían el negocio: registrar una reparación, entregarla, cobrarla. Uno por cada, sin las variantes, que ya están probadas abajo.

```ts
test('a repair is delivered and it stays so', async ({ page, request }) => {
  const bike = `Roja ${crypto.randomUUID()}`;
  await request.post('/api/repairs', { data: { bike } });

  await page.goto('/repairs');
  const row = page.getByRole('listitem').filter({ hasText: bike });
  await row.getByRole('button', { name: 'Entregar' }).click();
  await expect(row).toContainText('Entregada');

  await page.reload();
  await expect(row).toContainText('Entregada');
});
```

Cuatro decisiones de ese test:

- **Prepara por la API.** Crear la reparación desde la pantalla sería otro viaje y otra razón para fallar.
- **Datos propios.** El nombre es irrepetible y todo se busca dentro de **su** fila. Puedes ejecutarlo diez veces sobre la misma base de datos.
- **Localizadores como los de una persona:** el papel y el texto.
- **Recarga antes de la última comprobación.** Hasta ahí, la pantalla podría estar enseñando lo que tenía en memoria. Después de recargar, lo que ves ha salido de la base de datos.

**No hay esperas fijas.** Un localizador y `expect(...)` reintentan hasta que se cumple o se acaba el tiempo. Ojo con lo que no espera: `await row.count()` mira una vez y sigue.

**Cuándo ejecutarlos.** No a cada guardado, como los de unidad. Antes de unir un cambio y antes de publicar, en la integración continua, contra la versión **compilada**, que es la que se publica.

**Cuando falla en otra máquina,** necesitas ver qué pasó. Playwright guarda una traza, con cada paso, la red y la página en ese momento.

## Error típico

Encadenar tests: el primero crea, el segundo edita lo que creó el primero. No puedes ejecutar uno solo y, si falla el primero, fallan todos.

Una IA resuelve un fallo aquí con `waitForTimeout(3000)` o con `.first()` cuando un localizador encuentra dos elementos. Lo primero es una apuesta; lo segundo puede estar pulsando el botón de otra bici. Estrecha la búsqueda.

## Fuentes

- [Playwright: buenas prácticas](https://playwright.dev/docs/best-practices)
- [Playwright: usar la API en los tests](https://playwright.dev/docs/api-testing)
- [Playwright: visor de trazas](https://playwright.dev/docs/trace-viewer)
