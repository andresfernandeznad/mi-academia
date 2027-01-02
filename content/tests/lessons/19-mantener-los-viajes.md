---
id: mantener-los-viajes
title: "Viajes que no dan guerra"
minutes: 8
sources:
  - https://playwright.dev/docs/auth
  - https://playwright.dev/docs/mock
  - https://playwright.dev/docs/debug
outside:
  open: "Una terminal en la carpeta «compensations/e2e» del ejercicio, con PostgreSQL en marcha."
  how: "Ejecuta «npx playwright test --ui», elige tu test y recórrelo paso a paso. Después, prueba «npx playwright codegen http://localhost:8090» y compara los localizadores que propone con los tuyos."
  learn: "A encontrar por qué falla un viaje sin llenar el test de mensajes, y a buscar elementos como lo haría una persona."
---
## Por qué importa

El taller empezó con tres viajes y ya tiene veinte. Todos entran por la pantalla de inicio de sesión, y cuando cambió el texto del botón «Entrar» se pusieron en rojo los veinte a la vez. Arreglarlos costó una mañana. Alguien propone borrarlos.

## Idea central

Los tests de navegador se pagan al mantenerlos. Cuatro costumbres lo abaratan.

**1. Entra una vez, no en cada test.** Un proyecto de preparación inicia sesión y guarda las cookies en un fichero. Los demás empiezan ya dentro:

```ts
// auth.setup.ts
setup('sign in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Correo').fill('eva@example.com');
  await page.getByLabel('Contraseña').fill(process.env['E2E_PASSWORD']!);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Hola, Eva')).toBeVisible(); // Espera a estar dentro
  await page.context().storageState({ path: 'playwright/.auth/eva.json' });
});
```

Ese fichero **es una sesión abierta**: va en `.gitignore`. Si los tests cambian datos de la misma cuenta a la vez, cada uno necesita la suya.

**2. Lo repetido, en un sitio.** Si cinco tests abren una reparación, que haya una función `openRepair(page, bike)`. Cuando cambie la pantalla, se arregla una vez. No metas comprobaciones dentro: que se vea en el test qué se espera.

**3. Falsea la red solo para lo que no puedes provocar.** ¿Qué enseña la pantalla si la API devuelve un `500`? Con `page.route` lo decides tú:

```ts
await page.route('**/api/repairs*', (route) => route.fulfill({ status: 500 }));
```

Ese test ya no es de extremo a extremo: prueba la pantalla en un navegador. Vale, mientras los viajes importantes sigan usando el servidor de verdad. Y si se puede probar en el componente, sale más barato allí.

**4. Aprende a mirar antes de tocar.** Cuando uno falla:

| Herramienta | Cuándo |
| --- | --- |
| La traza, `show-trace` | Falló en otra máquina |
| `--ui` | Lo tienes delante y quieres ir paso a paso |
| `--debug` | Quieres parar en una línea y probar localizadores |
| `--repeat-each=20` | Falla a veces y necesitas verlo |

Empieza por una pregunta: **¿falla el test o falla la aplicación?** Haz el viaje a mano. Si tú tampoco puedes, el test ha hecho su trabajo.

**Cuándo borrar uno.** Si lo que comprueba ya está probado más abajo y nunca ha encontrado nada que no encontraran otros, sobra.

## Error típico

Subir el tiempo de espera general a 60 segundos porque uno fallaba. Ahora los veinte tardan un minuto en decir que algo está roto.

Una IA arregla un viaje en rojo cambiando el localizador por uno que encuentre algo: `.locator('button').nth(2)`. Pasa hoy, y mañana pulsa otro botón. Pídele que explique qué ha cambiado en la pantalla.

## Fuentes

- [Playwright: sesiones guardadas](https://playwright.dev/docs/auth)
- [Playwright: falsear la red](https://playwright.dev/docs/mock)
- [Playwright: depurar](https://playwright.dev/docs/debug)
