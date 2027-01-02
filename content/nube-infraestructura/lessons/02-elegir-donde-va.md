---
id: elegir-donde-va
title: "Elegir dónde se ejecuta"
minutes: 9
sources:
  - https://docs.aws.amazon.com/decision-guides/latest/containers-on-aws-how-to-choose/choosing-aws-container-service.html
  - https://12factor.net/
---
## Por qué importa

Dos personas mantienen la web de cocina. Han montado un clúster de Kubernetes porque «es lo que se usa». Un tercio de su tiempo se va en actualizarlo. Su programa es una API y una base de datos.

## Idea central

La pregunta no es cuál es mejor, sino **qué quieres dejar de hacer**. Las opciones, de menos a más trabajo:

| Opción | Encaja cuando | Se paga con |
| --- | --- | --- |
| **Plataforma que recibe tu imagen** (Render, Cloud Run, Fargate con ayuda) | Uno o pocos programas y un equipo pequeño | Menos control y, a partir de cierto tamaño, más precio |
| **Funciones** | Algo que pasa a ratos: un fichero que llega, un aviso nocturno | Arranques en frío, límites de tiempo, difícil de probar en local |
| **Una máquina con Compose** | Uso interno, sin exigencia de estar siempre | Parches tuyos, y si cae, cae todo |
| **Kubernetes gestionado** | Muchos programas, varios equipos, reglas comunes | Aprenderlo, actualizarlo varias veces al año y un mínimo fijo al mes |

**Las preguntas que deciden,** por este orden:

1. ¿Cuánta gente lo va a mantener, y quién se levanta de noche?
2. ¿La carga es constante o a golpes? Lo que se apaga solo compensa a golpes.
3. ¿Hay algo que el sitio no permita: conexiones largas, mucha memoria, un proceso que dura horas?
4. ¿Qué ley o qué contrato se aplica a los datos?
5. ¿Cuánto cuesta con la carga de hoy y con diez veces más?
6. ¿Y cómo se sale de ahí?

**Lo que te deja elegir mañana** es que el programa sea una imagen normal: configuración por variables, nada guardado en su disco y logs por la salida estándar. Con eso, cambiar de sitio son días. Sin eso, meses.

**Escribe la decisión.** Media página: el problema, las opciones, la elegida, **por qué no las otras** y qué tendría que pasar para cambiarla. Dentro de un año nadie recordará los motivos, y alguien querrá rehacerlo.

**En un trabajo** te encontrarás la decisión tomada. Saber el porqué te sirve para no luchar contra ella, y para detectar cuándo ha dejado de tener sentido.

## Error típico

Elegir por el currículum. Kubernetes para un programa es como alquilar una nave industrial para una bicicleta: cabe, y pagas la nave.

Y el contrario: llegar a cuarenta programas, cada uno desplegado a su manera.

Una IA recomienda lo que más sale en sus textos. Dile cuántas personas sois y cuánto podéis pagar, y pídele el argumento en contra de su propia propuesta.

## Fuentes

- [AWS: cómo elegir un servicio de contenedores](https://docs.aws.amazon.com/decision-guides/latest/containers-on-aws-how-to-choose/choosing-aws-container-service.html)
- [Los doce factores de una aplicación](https://12factor.net/)
