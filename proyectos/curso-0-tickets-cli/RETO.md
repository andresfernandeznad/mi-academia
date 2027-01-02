# Cuotas pendientes de un club

Un programa de terminal que cruza dos ficheros y dice quién no ha pagado la cuota del mes. Es el reto de «Java esencial»: otro problema, sin tests preparados y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes hacer un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

La tesorera de un club deportivo descarga cada mes los pagos del banco y los compara a mano con la lista de socios. Tarda una tarde, y dos veces ha reclamado a alguien que ya había pagado. Quiere una lista fiable de quién debe y cuánto, y saber qué líneas del banco no se han podido leer.

El club es un supuesto.

## Qué vas a aprender

- Qué sabes hacer ya sin guía: modelar, validar, agrupar e informar.
- Qué se te ha olvidado, para repasarlo.
- Escribir tú los tests cuando nadie te los da.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con el Curso 0 terminado.
- Git, el JDK 25 y Maven, como en el Curso 0.
- Entre 1 y 2 horas seguidas. Si a las 2 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-0-1
mkdir -p retos/cuotas-club/src/main/java retos/cuotas-club/src/test/java
cp tickets-cli/pom.xml retos/cuotas-club/
cd retos/cuotas-club
```

En el `pom.xml` copiado, cambia el `artifactId` por `cuotas-club`. Crea los dos ficheros de «Los datos» y empieza.

**Las reglas del reto.** Sin lecciones, sin mirar tu solución del Curso 0 y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **La lista es correcta.** Con los datos de ejemplo y el mes `2027-03`, sale lo que dice «El resultado esperado».
  - **A mano, con la guía de la academia:** las secciones «Las reglas» y «El resultado esperado» de esta página.
  - **A mano, con la documentación oficial:** [`Collectors`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Collectors.html) para sumar por socio y [`YearMonth`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/YearMonth.html) para el mes.
- [ ] **Una línea mala no detiene nada.** Las tres líneas incorrectas aparecen con su número y su motivo, y el resto se procesa.
  - **A mano, con la guía de la academia:** la sección «Las reglas» de esta página.
- [ ] **No se puede crear un pago incorrecto.** Un pago con importe cero, sin socio o sin fecha falla al crearse, no después.
  - **A mano, con la documentación oficial:** [clases de tipo record](https://docs.oracle.com/en/java/javase/25/language/records.html).
- [ ] **Tests que fallarían.** Al menos cinco, uno por regla que pueda romperse. Comprueba dos de ellos: estropea el código a propósito y mira cómo fallan.
  - **A mano, con la documentación oficial:** [JUnit: escribir tests](https://docs.junit.org/current/writing-tests/intro.html) y las [comprobaciones de AssertJ](https://docs.assertj.dev/assertj-core/3.27/).
- [ ] **Publicado y explicado.** La rama está en GitHub y el README del reto dice qué hiciste sin ayuda y qué tuviste que buscar.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Los datos

`socios.csv`. La cuota va en céntimos:

```text
socio;nombre;cuota
S1;Ana;3000
S2;Luis;3000
S3;Marta;4500
S4;Omar;3000
```

`pagos.csv`. El importe va en céntimos:

```text
socio;importe;fecha
S1;3000;2027-03-02
S2;1000;2027-03-05
S2;1500;2027-03-20
S3;4500;2027-02-27
S9;3000;2027-03-08
S4;tres mil;2027-03-09
S1;3000;08/03/2027
```

## Las reglas

1. El programa recibe tres argumentos: los dos ficheros y el mes, como `2027-03`.
2. Un socio puede pagar en varias veces: se suman sus pagos del mes. Si paga de más, no debe nada.
3. Un pago de otro mes no es un error, pero no cuenta.
4. Una línea de `pagos.csv` es incorrecta si no tiene tres columnas, si el socio no está en la lista, si el importe no es un entero mayor que cero o si la fecha no es `AAAA-MM-DD`.
5. La lista muestra solo a quien debe algo, de mayor a menor deuda, y el total. Si dos deben lo mismo, decides tú el orden.
6. `socios.csv` se da por bueno.

## El resultado esperado

Para marzo de 2027, el texto exacto lo decides tú. Los datos son estos:

| Socio | Debe |
| --- | --- |
| Marta | 45,00 € |
| Omar | 30,00 € |
| Luis | 5,00 € |
| **Total** | **80,00 €** |

Líneas incorrectas de `pagos.csv`, contando la cabecera como línea 1: la 6 (socio desconocido), la 7 (importe) y la 8 (fecha).

## Qué no comprueba

Los genéricos, las jerarquías selladas ni las zonas horarias. Para eso está el repaso diario.

## Para tu portfolio

Escribe un `README.md` en `retos/cuotas-club` con el problema en dos frases, la salida del programa, una decisión tuya y **qué hiciste sin ayuda y qué tuviste que buscar**. Es un ejercicio corto: enséñalo junto al importador de tickets, no en su lugar. Usa solo datos inventados.

Desde la raíz del repositorio:

```bash
git add retos/cuotas-club
git commit -m "feat: add the club fees challenge"
git push -u origin reto-0-1
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
