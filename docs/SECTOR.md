# Situación del sector y qué pide

En qué se apoya el temario. Consultado el 30 de diciembre de 2026; se revisa **cada tres meses** (tarea E6 de [PLAN.md](PLAN.md)).

## Qué dicen los datos

| Dato | Fuente | Qué implica para el temario |
| --- | --- | --- |
| En septiembre de 2026, Tecnoempleo publicó 2.970 ofertas en España: Java aparece en 1.336, Python en 1.131, SQL en 934, AWS en 684 y Angular en 501 | [Tecnoempleo](https://blog.tecnoempleo.com/candidatos/2026/23589/empleo-it-en-espana-en-septiembre-de-2026/) | Java y Angular siguen siendo una base válida. Faltaban Python y nube |
| Las ofertas tecnológicas en España con IA en el título pasaron del 1,5 % en 2023 al 10,5 % en 2026 (hasta septiembre) | [Manfred](https://www.getmanfred.com/tech-career-report) | La IA no es un módulo suelto: tiene fase propia |
| La demanda de Kubernetes en España es aproximadamente el doble que su oferta de profesionales; la de Azure y Terraform, entre 1,7 y 2 veces | [Manfred](https://www.getmanfred.com/tech-career-report) | Módulo de nube e infraestructura |
| En EE. UU., las ofertas de desarrollo subieron casi un 15 % desde febrero de 2025, pero siguen un 27,5 % por debajo de 2020. Los puestos sénior suman el 71 % del aumento entre mayo de 2025 y mayo de 2026 | [Indeed Hiring Lab](https://hiringlab.indeed.com/2026/07/08/ai-and-job-postings-from-destruction-to-creation/) | Pesa más el criterio que escribir código rápido |
| Solo el 6,6 % de los encuestados confía en la IA también para decisiones importantes | [Stack Overflow 2026](https://survey.stackoverflow.co/2026) | Verificar y revisar es una competencia central |
| Poner al usuario en el centro cambia si la IA mejora o empeora el rendimiento de un equipo | [DORA](https://services.google.com/fh/files/misc/2025_dora_ai_capabilities_model.pdf) | Producto se enseña también a quien se queda en ingeniería |

## La base y las dos salidas

La base es siempre **full stack**. Las salidas se añaden encima: no la sustituyen.

### Full stack con IA (tronco común)

Construye y opera aplicaciones completas, integra IA en ellas y trabaja con agentes sin perder el control del resultado.

### Product engineer

Decide **qué** construir además de construirlo. [PostHog](https://posthog.com/product-engineer/skills), que contrata este perfil, pide hablar con clientes, analítica de producto, experimentos, UX y programar con IA. También pide entender el negocio, escribir bien y probar en producción.

- En España el título casi no aparece en los portales de empleo; [Manfred](https://www.getmanfred.com/tech-career-report) espera que crezca, aunque avisa de que es su lectura y no un dato. Conviene buscar también «full stack» en empresas de producto.
- [Una oferta de Madrid](https://freehire.me/jobs/product-engineer-remoto-primeit-espana-kjpwaffp) (3 de diciembre) pide Java o Kotlin, o TypeScript con React; uso habitual de agentes, trato con negocio y justificar decisiones.
- Las pocas ofertas con stack visible en [Hacker News](https://hnhiring.com/technologies/typescript) usan React; en diciembre ninguna pedía Angular ni Java. Son pocas, así que solo es una pista.

### Forward deployed engineer (FDE)

Lleva un producto, casi siempre de IA o datos, a funcionar **dentro de un cliente**: descubre el problema, integra, despliega y acompaña.

- Una [lectura de 224 ofertas](https://jobsbyculture.com/blog/forward-deployed-engineer-boom-2026) agrupa lo que piden en cuatro áreas: IA en producción, comunicación con el cliente, responsabilidad de principio a fin y criterio de negocio. Cita Python y TypeScript como lenguajes habituales. No explica su método.
- [Palantir en Madrid](https://jobs.lever.co/palantir/53fb4c05-f949-4146-a046-5c063c36a628) pide Python, Java, C++ o TypeScript, español fluido, viajar hasta un 25 %, con flexibilidad, y habilitación de seguridad o poder obtenerla.
- [OpenAI en Madrid](https://jobs.ashbyhq.com/openai/14c5d693-7e85-4c26-8ca7-0b6f68fe6ace/application) pide llevar el despliegue desde el descubrimiento hasta producción y viajar hasta un 50 %.
- [Un portal especializado](https://deployaijobs.com/fde-jobs-in-spain/) recogía unas dos docenas de puestos de FDE y perfiles cercanos en España: es un mercado pequeño.

**Antes de elegir FDE:** suele implicar viajes y trato constante con clientes. Eso no se aprende con lecciones, así que conviene probarlo con un cliente real (módulo 6.3). Un cliente simulado sirve para practicar el método, no para saber si te gusta ese trato.

## Qué pide el sector y dónde se aprende

| Se pide | Full stack | Product engineer | FDE | Módulos |
| --- | --- | --- | --- | --- |
| Backend, datos y APIs | Sí | Sí | Sí | 0.1, 1.1–1.5 |
| Frontend | Sí | Sí, a menudo React | A veces | 2.1, 5.4 |
| Tests | Sí | Sí | Sí | 2.2 |
| Observabilidad y despliegue | Sí | Sí | Sí | 2.3 |
| Nube e infraestructura | Sí | Sí | Sí | 2.4 |
| Diseño de sistemas | Sí | Sí | Sí | 3.1–3.3 |
| Programar con agentes y verificar | Sí | Sí | Sí | 0.2 |
| LLM, RAG, evaluación y agentes | Sí | Sí | Central | 4.1–4.4 |
| Hablar con usuarios, priorizar y proponer con precio y alcance | Ayuda | Central | Central | 5.1 |
| UX, métricas y experimentos | Ayuda | Central | Ayuda | 5.2, 5.3 |
| Python | Ayuda | Ayuda | Central | 6.1 |
| Integrar sistemas y datos ajenos | Ayuda | Ayuda | Central | 6.2 |
| Dirigir un despliegue con un cliente | No | Ayuda | Central | 6.3 |

Los niveles son una valoración propia a partir de las fuentes de arriba, no una medición.

## Límites de este análisis

- Las cifras son de fuentes con interés en el sector: portales de empleo y empresas que contratan o venden herramientas.
- Contar ofertas que mencionan una tecnología no dice cuánto pesa en el puesto.
- Las ofertas caducan: los enlaces a puestos concretos pueden dejar de funcionar.
- El inglés no está en el temario, pero mucha documentación y muchas ofertas están en ese idioma.
- Nadie puede garantizar qué pedirá el sector dentro de unos años. Por eso hay revisión trimestral.
