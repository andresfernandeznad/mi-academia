---
id: servicios-y-estado
title: "Servicios y dónde vive el estado"
minutes: 8
sources:
  - https://angular.dev/guide/di
  - https://angular.dev/guide/di/creating-and-using-services
---
## Por qué importa

El nombre de la socia se ve arriba, en el perfil y en la reserva. Si cada componente lo pide por su cuenta, hay tres peticiones y, al cambiarlo en el perfil, arriba sigue el antiguo. Algo tiene que ser **el sitio** donde está ese dato.

## Idea central

Un **servicio** es una clase que no pinta nada y que Angular crea una sola vez para toda la aplicación:

```ts
@Service()
export class Membership {
  private readonly http = inject(HttpClient);
  private readonly current = signal<Member | null>(null);

  readonly member = this.current.asReadonly();
  readonly canBook = computed(() => (this.current()?.credits ?? 0) > 0);

  async load(): Promise<void> {
    this.current.set(await firstValueFrom(this.http.get<Member>('/api/me')));
  }
}
```

Y quien lo necesita lo pide:

```ts
private readonly membership = inject(Membership);
```

`inject()` es la **inyección de dependencias** que ya conoces de Spring, con la misma idea: no construyes tus dependencias, las pides, y en una prueba puedes cambiarlas. Solo funciona mientras Angular está creando la clase (en un campo o en el constructor) o llamando a una función suya, como los guards de la lección 13. En un método que se llama después da un error, y también detrás de un `await`: pide todo lo que necesites al principio.

`@Service()` es la forma corta y moderna de `@Injectable({ providedIn: 'root' })`, que verás en casi todo el código que ya existe.

**¿Dónde pongo este dato?** Lo más cerca posible de quien lo usa:

| El dato | Vive en |
| --- | --- |
| Si el menú está abierto | El componente |
| El filtro y la página de una lista | La **dirección** (lección 7) |
| Quién ha entrado | Un servicio |
| La lista de huecos | El servidor. En pantalla hay una **copia**, que envejece |

La última fila importa. Lo que pediste hace diez minutos ya puede ser mentira: alguien ha reservado. Guardar copias en un servicio «para no volver a pedir» obliga a decidir cuándo caducan, y eso es lo difícil. Empieza pidiendo otra vez al entrar en la pantalla.

**Un servicio global vive lo que la aplicación.** No se limpia al cambiar de pantalla ni cuando sale una persona y entra otra. Si guarda datos de alguien, alguien tiene que vaciarlo.

¿Hace falta una biblioteca de estado, como NgRx? Para muchas aplicaciones, un servicio con signals basta. Se nota que se queda corto cuando muchas pantallas cambian lo mismo y cuesta saber quién ha sido.

## Error típico

Exponer el signal modificable: `readonly member = signal(...)` público. Cualquiera hace `member.set(null)` y el servicio deja de mandar en su propio dato.

Una IA tiende a crear un servicio por entidad que guarda todas las listas «como caché». Pregúntale cuándo se vacía. Si no hay respuesta, acabas de ganar datos viejos en pantalla.

## Fuentes

- [Angular: inyección de dependencias](https://angular.dev/guide/di)
- [Angular: crear y usar servicios](https://angular.dev/guide/di/creating-and-using-services)
