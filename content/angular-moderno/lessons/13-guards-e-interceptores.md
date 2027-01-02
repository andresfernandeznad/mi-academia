---
id: guards-e-interceptores
title: "Guards, interceptores y qué hacer con un 401"
minutes: 9
sources:
  - https://angular.dev/guide/routing/route-guards
  - https://angular.dev/guide/http/interceptors
  - https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
---
## Por qué importa

Cada pantalla del club empezaba con las mismas seis líneas: «si no ha entrado, llévalo a la entrada». En la undécima se olvidaron. Lo que se repite en todas las pantallas o en todas las peticiones necesita un solo sitio.

## Idea central

Hay dos puntos de paso, y cada uno sirve para una cosa.

**Un guard decide si se entra en una ruta:**

```ts
export const members: CanActivateFn = async (_route, state) => {
  const router = inject(Router);
  const member = await inject(Membership).who();
  return member ? true : router.createUrlTree(['/acceso'], { queryParams: { next: state.url } });
};
```

Devuelve **adónde ir**, en lugar de navegar por su cuenta y devolver `false`. Se pone en la ruta: `canActivate: [members]`. Si la pregunta puede fallar, rodéala con `try/catch`: un guard que lanza un error deja la pantalla en blanco. Y si no quieres que cambie la dirección de la barra, por ejemplo para decir «no hay conexión» sin perder dónde estaba, devuelve `new RedirectCommand(router.parseUrl('/sin-conexion'), { skipLocationChange: true })`.

No protege los datos: quien quiera los pedirá con `curl`. Sirve para no enseñar una pantalla que no va a funcionar. La protección es del servidor.

**Un interceptor ve todas las peticiones:**

```ts
export const sessionEnded: HttpInterceptorFn = (request, next) => {
  const membership = inject(Membership);
  return next(request).pipe(tap({
    error: (e) => { if (e instanceof HttpErrorResponse && e.status === 401) membership.ended(); },
  }));
};
```

Se registra con `provideHttpClient(withInterceptors([sessionEnded]))`. Mira y avisa, pero deja pasar el error: quien pidió los datos también tiene que enterarse.

**Cada respuesta pide algo distinto:**

| Respuesta | Significa | En pantalla |
| --- | --- | --- |
| `401` en cualquier petición | Ya no hay sesión | A la entrada, diciendo por qué, y de vuelta después |
| `401` al preguntar quién soy | No ha entrado | Nada raro |
| `401` al entrar | Contraseña incorrecta | Mensaje en el formulario |
| `403` | Está dentro y esto no le toca | «No tienes permiso». **No** a la entrada |
| `404` | No existe, o no es suyo | «No existe» |

Son tres `401` con tres sentidos. Un interceptor que los trate igual convierte una errata en la contraseña en «tu sesión ha terminado». Y mandar un `403` a la entrada crea un bucle: entra, no puede, entra otra vez.

**Volver a donde iba.** Guardar la dirección en `?next=` es cómodo y tiene trampa: lo puede escribir cualquiera. Un enlace con `?next=https://club-falso.example` usa tu entrada, que es de fiar, para dejar a la persona en la web de otro. Es una **redirección abierta**. Acepta solo rutas internas, y recuerda que `//club-falso.example` también es otra web. El router de Angular no sale de tu aplicación; `location.href` y `location.assign`, sí.

**Esconder lo que no puede usar** es cortesía: un botón que siempre responde «no» molesta. Que salga del mismo dato, el rol que dijo el servidor, y no de una lista aparte.

## Error típico

Dos guards en la misma ruta, uno que carga a la persona y otro que mira su rol. Angular los lanza **a la vez**, así que el segundo no puede contar con el primero. Que los dos usen un servicio que espere a la respuesta.

Una IA mete en el interceptor reintentos, avisos, trazas y transformaciones. Como afecta a todas las peticiones, cada línea ahí tiene consecuencias lejos. Que haga una cosa.

## Fuentes

- [Angular: guards](https://angular.dev/guide/routing/route-guards)
- [Angular: interceptores](https://angular.dev/guide/http/interceptors)
- [OWASP: redirecciones sin comprobar](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html)
