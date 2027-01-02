# Cómo estudiar

Mi Academia prepara a un desarrollador con experiencia para ser **full stack con IA** y, si quiere, pasar después a product engineer o a forward deployed engineer. Esta guía explica cómo usarla y deja listo tu ordenador. Se lee en 5 minutos.

## Para quién es

Para quien ya trabaja programando, unos 3 años o más, con Java, Angular o algo parecido. No enseña a programar desde cero. Tampoco da el backend por sabido: las lecciones empiezan por los fundamentos.

## Qué haces en cada módulo

1. **Diagnóstico.** Respondes sin leer. Lo que ya sabes queda hecho y te saltas esas lecciones, pero no el proyecto.
2. **Lecciones.** Duran unos minutos y se leen en el móvil. Responde antes de mirar la explicación: recordar enseña más que releer.
3. **Proyecto a mano.** En el ordenador, sin que una IA te dé el código. Cada objetivo dice con qué apoyarte.
4. **Proyecto con un agente.** Tú decides, escribes los tests y revisas. El agente construye.
5. **Repaso.** Las preguntas vuelven cada vez más espaciadas, hasta 20 al día.
6. **Reto.** Un mes después, un ejercicio corto sin ayuda.

Un módulo está **superado** cuando pasan los tests de su proyecto, no cuando has leído sus lecciones. Si el proyecto no tiene tests, lo cierras con un enlace público y tu propia valoración.

## Cada día

Abre la app y sigue el plan de «Hoy». Primero va el repaso, porque caduca; después, la siguiente lección o el proyecto. El plan se ajusta a los minutos que tengas. Hay una excepción: al terminar la fase 2, abre tú «Descubrir qué construir» (5.1) antes de empezar la fase 3. «Hoy» lo propone más tarde.

- **Con 15 minutos** basta para el repaso y, a veces, una lección. Un día corto cuenta igual.
- **Para el proyecto,** reserva una hora o más y el ordenador.
- **Un ritmo de 6 a 8 horas por semana** da para el tronco común en 14 a 19 meses. Es una estimación.

En «Tu plan» eliges la salida, los días por semana, los minutos y un recordatorio para el calendario.

## Cuando ya tengas proyectos

En «Practicar para el trabajo», en el roadmap:

- **Simulacros:** una caída, un cliente o el cambio de un agente. Se hacen sin ayuda y en una sentada, con los criterios de la app para comparar.
- **Portfolio:** la app monta la página con lo que eliges. Los textos los escribes tú y la publicas tú, a mano, con la guía que aparece al descargarla.
- **Entrevistas:** copias un guion, tu asistente pregunta y tú respondes sin mirar el código. Después marcas qué ha salido bien y la app te dice qué módulo repasar.

Nada de esto cuenta como prueba en el mapa de competencias: es práctica.

## Cómo usar la IA mientras aprendes

- **En lo que va a mano,** pregúntale conceptos, no código. Si te da la solución, aprendes menos.
- **Tu repositorio de prácticas trae un tutor.** Es un fichero que hace que tu agente de código te pregunte y te dé pistas. Funciona con el agente que ya uses.
- **En lo que va con agente,** no aceptes nada que no sepas explicar.

Mi Academia no usa ni paga ninguna IA mientras estudias.

## Prepara el ordenador

Para las lecciones basta el móvil. Para los proyectos necesitas esto, todo gratuito salvo, quizá, el agente:

| Qué | Para qué | Comprueba que funciona |
| --- | --- | --- |
| [Git](https://git-scm.com/downloads) y una cuenta de [GitHub](https://github.com/) | Guardar y corregir tus proyectos | `git --version` |
| [JDK 25](https://adoptium.net/temurin/releases/?version=25) | Java | `java -version` dice 25 |
| [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior | Compilar y ejecutar los tests | `mvn -version` dice `Java version: 25` |
| [Node](https://nodejs.org/en/download) 24 | Angular, a partir de la fase 2 | `node -v` dice 24 |
| [Docker](https://docs.docker.com/get-started/get-docker/) | Base de datos y contenedores, a partir de «Bases de datos» | `docker run hello-world` |
| Un agente de código, el que prefieras | Las partes con agente. Mira antes si tu plan tiene coste o límites | Le pides que liste los ficheros de una carpeta |
| [Ollama](https://ollama.com/download) | Ejecutar un modelo de IA en tu ordenador, a partir de la fase 4. Necesita memoria y disco libres; la guía dirá qué modelo usar | `ollama --version` |

Para el primer módulo solo hacen falta Git, el JDK y Maven. Deja el resto para cuando lo pida cada guía.

Si `mvn -version` dice otra versión de Java, la variable `JAVA_HOME` apunta a otro JDK. Es el error más frecuente.

## Qué conviene saber antes de empezar

- **Tu progreso se guarda en este navegador.** Entra con GitHub para tenerlo también en otro dispositivo, o exporta una copia desde «Cuenta».
- **Después de la primera visita, las lecciones funcionan sin conexión.**
- **El método es una decisión razonada, no una garantía** de aprender ni de encontrar empleo. En qué se apoya está en «El método».
