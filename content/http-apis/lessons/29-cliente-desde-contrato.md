---
id: cliente-desde-contrato
title: "Del contrato al cliente"
minutes: 7
sources:
  - https://learn.openapis.org/
  - https://github.com/openapi-ts/openapi-typescript
  - https://springdoc.org/
outside:
  open: "La guía del taller «Las recogidas que nadie encuentra», en tu ordenador."
  how: "Genera los tipos de la tienda antes y después de cambiar el contrato y mira qué señala el compilador."
  learn: "A que un cambio de la API se note al compilar y no en producción."
  workshop: true
---
## Por qué importa

Alguien copia a mano los tipos de la API en la web. Coinciden ese día. En marzo la API cambia un campo, nadie toca la web y el error aparece en la pantalla de un cliente.

## Idea central

Si el contrato está escrito, los tipos del cliente **se generan**:

```bash
npx openapi-typescript contract/reservas.yaml --output src/api.ts
```

```ts
import type { components } from './api.ts';

type Booking = components['schemas']['Booking'];
```

`openapi-typescript` funciona, pero ya no recibe mejoras ni arreglos: verás el aviso al instalarlo. Aquí basta, porque solo se ejecuta al desarrollar y no llega a la web. En un proyecto nuevo, mira antes qué alternativa se mantiene. La idea no cambia: los tipos salen del contrato.

Lo que ganas no es ahorrar tecleo. Es que **un cambio que rompe se convierte en un error de compilación**: alguien quita `phone` del contrato, regeneras y el compilador señala las cuatro pantallas que lo usaban.

Reglas para que funcione:

- **El fichero generado no se edita.** El próximo `generate` borraría tu cambio. Si necesitas otra forma, crea un tipo tuyo a partir de él.
- **Se regenera en CI.** Si al hacerlo cambia el fichero, alguien tocó el contrato y no la web, y el build tiene que fallar.
- **Trata `null` y los opcionales como te los da.** Si el tipo dice `string | null`, la API te avisa de un caso real. Poner `!` es taparse los ojos.

**Lo que no garantizan.** Los tipos desaparecen al ejecutar. Si la API devuelve otra cosa, `await response.json() as Booking` no protesta: `as` es una promesa tuya, no una comprobación. El contrato tiene que ser cierto, y de eso va la lección siguiente.

**¿Y al revés, el contrato desde el código?** En Spring, *springdoc* lee tus controladores y publica el OpenAPI, con una página para probarlo. Es cómodo y no se desactualiza, pero:

| Primero el contrato | Primero el código |
| --- | --- |
| Cliente y servidor empiezan a la vez | El contrato sale gratis |
| Se discute antes de programar | Sale lo que se programó, no lo que se quería |
| Hay que comprobar que el código cumple | Hay que completar errores y obligatorios a mano |

Lo que una herramienta no sabe ver en tu código, como qué errores da cada ruta o qué significa un campo, lo tienes que escribir igual.

Para **leer** una API ajena, abre su OpenAPI en un visor y fíjate en cuatro cosas: cómo te identificas, qué campos son obligatorios, qué errores documenta y qué está marcado como `deprecated`.

## Error típico

Generar el cliente una vez y olvidarse. Seis meses después es un fichero copiado a mano, pero más largo.

Las IA, cuando el tipo generado no encaja con su código, cambian el tipo o añaden `as any`. El aviso era el motivo de generarlo.

## Fuentes

- [OpenAPI: primeros pasos](https://learn.openapis.org/)
- [openapi-typescript](https://github.com/openapi-ts/openapi-typescript)
- [springdoc-openapi](https://springdoc.org/)
