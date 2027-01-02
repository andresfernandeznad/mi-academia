# La factura que no cuadra

Un programa de hace diez años factura cada mes. Tres clientes han reclamado, la oficina ha mandado siete avisos y quien lo escribió ya no está. Es el taller de «Java esencial»: aquí no se programa desde cero, se entiende, se arregla y se mejora lo que hizo otro.

**Se hace en el ordenador, no en la app.** Va después del proyecto de tickets y es independiente: otra carpeta, `taller-java/`, y otra rama.

## Para qué sirve

Una empresa de mantenimiento cobra por partes: cada visita de un técnico es un parte, y a fin de mes un programa los suma y saca las facturas. Nadie se atreve a tocarlo. Cuando falla, una persona rehace la factura en una hoja de cálculo: unas seis horas cada cierre, y alguna factura sale mal dos veces.

Quieren facturas correctas, que el programa diga qué falla cuando falla y poder añadir un contrato nuevo sin miedo.

La empresa es un supuesto y los datos son inventados. Los fallos son de los que se encuentran en programas de verdad.

## Qué vas a aprender

- Entender un programa de otro antes de tocarlo.
- Llegar de un aviso a su causa con la traza y con el depurador, sin adivinar.
- Demostrar cada fallo con un test antes de arreglarlo.
- Calcular dinero con exactitud y redondear donde toca.
- Modernizar código antiguo sin cambiar lo que hace.
- Arreglar un proyecto de Maven que no compila, no prueba o no arranca, y moverte por uno de varios módulos.
- Contar un diagnóstico de forma que otra persona lo pueda aprobar.

## Qué necesitas

- Tu repositorio `helpdesk-ia`. Si aún no lo tienes, créalo desde [helpdesk-ia-base](https://github.com/andresfernandeznad/helpdesk-ia-base) con «Use this template».
- [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/download.cgi) 3.8.6 o superior. `mvn -version` debe decir `Java version: 25`.
- Un editor con depurador: [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) o [VS Code](https://code.visualstudio.com/docs/languages/java) con la extensión de Java. Los dos se pueden usar gratis.
- Entre 15 y 21 horas, en varios días. Cada aviso se puede cerrar en una tarde.

## Cómo empezar

En Windows, usa Git Bash en todos los pasos.

**1. Crea la rama y trae el punto de partida,** desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c taller-java
git remote add base https://github.com/andresfernandeznad/helpdesk-ia-base.git
git fetch base
git checkout base/main -- taller-java .github/workflows/taller-java.yml
git add -A
git commit -m "chore: add Java workshop starting point"
```

Si Git dice que `base` ya existe, sigue con la línea siguiente. Si al final dice que no hay nada que guardar, tu repositorio ya traía el taller: sigue.

**2. Ejecuta el cierre de febrero:**

```bash
cd taller-java
mvn compile
java -Duser.timezone=UTC -cp target/classes dev.miacademia.billing.Main \
  datos/clientes.csv datos/partes-febrero.csv datos/tarifas.csv datos/descuentos.csv 2026-02
```

`-Duser.timezone=UTC` imita al servidor de la oficina, que funciona en UTC. Si ves mal las tildes, añade `-Dstdout.encoding=UTF-8`.

**3. Ejecuta los tests que trae,** con `mvn test`. Pasan todos. Aun así hay siete avisos: eso dice algo de los tests.

**4. Mira el historial del programa.** Está en un fichero aparte, para leerlo sin tocar tu repositorio. Clónalo **fuera** de él:

```bash
git clone historia.bundle ~/historia-facturas
git -C ~/historia-facturas log
```

**5. Prepara el depurador.** Abre la carpeta `taller-java` en tu editor. En la configuración de ejecución de `Main`, pon los cinco argumentos del paso 2, `-Duser.timezone=UTC` como opción de la JVM y `taller-java` como carpeta de trabajo. También puedes depurar un test tuyo.

**6. Sube tu trabajo** cuando quieras, con `git push -u origin taller-java`. GitHub ejecuta tests que no están en tu copia: cada aviso arreglado pone su objetivo en verde. No los busques, porque contienen la pista de cada fallo.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican.
- **A mano, con la guía de la academia:** escribes tú, con la lección o la sección que se indica.

Si usas un agente como tutor, no le pegues un aviso para que encuentre la causa: es justo lo que se aprende aquí.

## Objetivos

### Los comprueban los tests

- [ ] **Del aviso a la causa.** Los avisos 1 y 2. Antes de tocar nada, escribe en tu cuaderno qué línea falló, qué valor era el malo y quién lo trajo. Lo comprueban `MissingRateTest` y `FileErrorsTest`.
  - **A mano, con la guía de la academia:** la lección [Leer una traza](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/leer-una-traza) y, para el segundo, [Ficheros](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/ficheros-y-texto).
- [ ] **Con el depurador.** Los avisos 3 y 4, sin añadir ni un `println`. Anota dónde paraste, qué condición pusiste y qué valor lo demostró. Lo comprueban `OneInvoicePerSiteTest` y `DiscountTest`.
  - **A mano, con la guía de la academia:** la lección [El depurador](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/depurar-con-el-ide).
  - **A mano, con la documentación oficial:** los puntos de ruptura de [IntelliJ IDEA](https://www.jetbrains.com/help/idea/using-breakpoints.html) o de [VS Code](https://code.visualstudio.com/docs/java/java-debugging).
- [ ] **Un test por fallo.** Los avisos 5 y 6. Primero un test en rojo que reproduzca el aviso y después el arreglo mínimo, en dos commits: `test:` y `fix:`. Lo comprueban `MonthOfTheWorkTest` y `YearClosingTest`.
  - **A mano, con la guía de la academia:** la lección [Del aviso al test que falla](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/de-un-aviso-a-un-test).
  - **A mano, con la documentación oficial:** [`ZonedDateTime`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/ZonedDateTime.html) y [`YearMonth`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/YearMonth.html).
- [ ] **Dinero exacto.** El aviso 7. Ningún importe usa `double`, del fichero a la pantalla. Los tests que trae el programa también usan `double`: aquí sí los cambias, en el mismo commit y sin cambiar los importes que esperan. Lo comprueba `ExactMoneyTest`.
  - **A mano, con la guía de la academia:** la lección [Dinero](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/dinero-y-redondeo) y la sección «Lo que dice el contrato» de esta guía.
- [ ] **Una función nueva.** El contrato `ANUAL`, como dice «La función nueva», dentro del programa que ya existe y sin cambiar las demás facturas. Lo comprueba `AnnualContractTest`.
  - **A mano, con la guía de la academia:** la sección «La función nueva» de esta guía. Escribe antes tus tests.
- [ ] **El build roto.** El proyecto de `build-roto/` compila, ejecuta su test y termina con un `.jar` que arranca. Lo comprueba el propio build en GitHub.
  - **A mano, con la guía de la academia:** las lecciones [Dependencias](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/dependencias-maven) y [El build falla](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/build-roto), y la sección «El build roto» de esta guía.
  - **A mano, con la documentación oficial:** [cómo hacer un `.jar` ejecutable](https://maven.apache.org/shared/maven-archiver/examples/classpath.html).
- [ ] **Varios módulos.** El proyecto de `varios-modulos/` compila desde la raíz, tiene un módulo nuevo que hereda del padre y lleva el wrapper. Lo comprueba el propio build en GitHub.
  - **A mano, con la guía de la academia:** la lección [Un build de varios módulos](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/varios-modulos) y la sección «Varios módulos» de esta guía.
  - **A mano, con la documentación oficial:** [trabajar con varios módulos en Maven](https://maven.apache.org/guides/mini/guide-multiple-modules.html).

### Los compruebas tú

- [ ] **Haz el mapa.** El recorrido de un parte, desde el fichero hasta la factura, en una página, y las seis preguntas de «El mapa» contestadas por escrito antes de abrir las respuestas.
  - **A mano, con la guía de la academia:** la lección [Entender código que no has escrito](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/leer-codigo-ajeno).
- [ ] **Tus tests detectan los siete fallos.** Hay al menos un test tuyo por aviso. Compruébalo: deshaz cada arreglo por separado y mira cómo su test se pone en rojo.
  - **A mano, con la guía de la academia:** la lección [Tests que aguantan](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/tests-a-fondo).
  - **A mano, con la documentación oficial:** [carpetas temporales](https://docs.junit.org/current/writing-tests/built-in-extensions.html) y [tests parametrizados](https://docs.junit.org/current/writing-tests/parameterized-classes-and-tests.html) en JUnit.
- [ ] **Refactoriza con red.** La lista de «El refactor» está hecha en pasos pequeños, con los tests en verde en cada commit, y la salida de los tres ficheros de partes es idéntica antes y después.
  - **A mano, con la guía de la academia:** las lecciones [Cambiar código antiguo sin romperlo](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/refactorizar-con-red), [Colaboradores](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/colaboradores-y-dobles), [Genéricos propios](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/escribir-genericos) y [Java antiguo](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/java-antiguo).
- [ ] **Deja rastro para la próxima vez.** Con SLF4J, el programa registra qué ficheros lee, con qué codificación, cuántos partes descarta y por qué. La factura que lee Contabilidad no cambia ni una línea.
  - **A mano, con la guía de la academia:** la lección [Logs con SLF4J](https://andresfernandeznad.github.io/mi-academia/m/curso-0-java/registrar-lo-que-pasa) y la sección «Los logs» de esta guía.
- [ ] **Explica el cambio.** La descripción de un pull request con lo que pide «Para tu portfolio», que entienda alguien que no ha visto el programa.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta guía.

## El orden

El mapa va primero. Después, los avisos en su orden, cada uno con su test. Luego el refactor, los logs y la función nueva, que se añade mejor sobre código ordenado. «El build roto» y «Varios módulos» son independientes: hazlos cuando quieras cambiar de tema.

## El mapa

1. ¿Qué clase decide si un parte es de este mes?
2. ¿Dónde se juntan los partes de una misma factura, y con qué se identifica esa factura?
3. ¿Quién decide el descuento y a qué sedes se aplica?
4. ¿Qué pasa con un parte de un cliente que no existe? ¿Y con uno repetido?
5. ¿Qué commit empezó a redondear cada parte y por qué? ¿Sigue valiendo ese motivo?
6. ¿Qué commit hizo que un cliente con varias sedes tenga varias facturas?

<details>
<summary>Ábrelo solo cuando hayas contestado las seis</summary>

1. `DateUtils.isInMonth`, que llama `InvoiceService` al principio del bucle.
2. En `InvoiceService.createInvoices`, en un `HashMap` cuya clave es `ClientKey`: el número del cliente y la sede.
3. `DiscountPolicy.percentFor`, con el número del cliente. Por eso vale para todas sus sedes.
4. El desconocido va a la lista «SIN FACTURAR». El repetido se descarta en silencio en `WorkLogReader`.
5. «Redondear cada parte a dos decimales», de 2017, para que la factura en papel cuadrara con la calculadora. El de 2024 quita el papel y dice que el contrato nuevo redondea solo el total: el motivo ya no vale.
6. «Una factura por sede», de 2018. Se encuentra con `git log -p` o con `git log -S`.

</details>

## Los avisos

Llegan como los escribe la oficina. No dicen la causa, y a veces se equivocan al suponerla.

1. **«El cierre de marzo peta.** Sale un montón de texto en inglés. El de febrero fue bien.» Fichero: `partes-marzo.csv`. Lo que no se pueda facturar tiene que salir en la lista «SIN FACTURAR», así: `P-0303;sin tarifa: FESTIVO/BASICO`. El resto se factura.
2. **«Con los partes de las tabletas viejas dice “No se pudo procesar” y nada más.** El fichero se abre bien en Excel.» Fichero: `partes-tableta.csv`, mes `2026-04`. Hay que poder leerlos sin pedir nada a los técnicos. Y si falta un fichero, el error tiene que decir cuál, conservando la causa.
3. **«Panadería Sol ha recibido dos facturas de febrero.** Será que la han dado de alta dos veces.»
4. **«A los clientes nuevos no les aplica el descuento.** A los de siempre, sí.» Academia Lumen tiene un 10 % y en febrero paga 80,00.
5. **«En la factura de marzo de Clínica Mirador hay una visita del 1 de abril.** El técnico entró a las 00:30. En mi ordenador sale bien; en el servidor, no.» La oficina y todos los clientes están en la España peninsular. Para verlo, arregla antes el aviso 1.
6. **«El cierre anual tarda minutos.** Cada año más.» Crea un fichero grande con `java datos/GenerarAnual.java 20000 > target/partes-anual.csv`. Ejecútalo como el de febrero, con ese fichero y `time` delante, y repite con 40 000 partes. Un año real trae unos 150 000 y tiene que tardar segundos.
7. **«A Norte Climatización le falta un céntimo.** Tres visitas de 20 minutos a 40 euros la hora son 40,00, no 39,99.» Se ve en febrero, cuando el aviso 3 esté arreglado.

## Lo que dice el contrato

> El importe de cada factura es la suma exacta de sus trabajos, menos el descuento acordado. Se redondea una sola vez, en el total de la factura, al céntimo más cercano. Medio céntimo se redondea hacia arriba.

El total del cierre es la suma de las facturas ya redondeadas, que es lo que se cobra.

## El refactor

Antes de empezar, guarda la salida de febrero, marzo y abril. Después de cada paso, compárala con `diff`; solo puede cambiar la línea «Emitidas el». Un commit por paso:

- `createInvoices` se divide en métodos que se leen como frases. Ninguno pasa de unas 25 líneas.
- Los contratos y los tipos de trabajo son un `enum` o una jerarquía sellada, no textos sueltos. Un tipo desconocido sale en «SIN FACTURAR» como `P-0999;tipo desconocido: X`, tenga tarifa o no. Ningún fichero trae ese caso: escribe antes su test y, si hoy sale otro texto, cámbialo en un commit `fix:` aparte.
- `InvoiceService` recibe sus tarifas, sus descuentos y un `Clock` por el constructor. Un test fija la fecha de emisión.
- `Date` y `SimpleDateFormat` desaparecen. Se usa `java.time`.
- Las clases que solo llevan datos son `record`. Pregúntate cuál **no** debería serlo.
- No queda ningún tipo crudo: añade `-Xlint:all` al [compilador en el `pom.xml`](https://maven.apache.org/plugins/maven-compiler-plugin/examples/pass-compiler-arguments.html) y `mvn clean compile` termina sin avisos sobre tus ficheros. Uno es de `BillingException` y no es un tipo crudo: las excepciones se pueden serializar y Java pide un número de versión, `private static final long serialVersionUID = 1L;`. Los avisos de `sun.misc.Unsafe` son del propio Maven. Los cuatro lectores comparten un método genérico en lugar de repetir el bucle.

Si tu salida cambia en un céntimo, no sigas: has mezclado un arreglo con un refactor.

## La función nueva

> Los clientes con contrato `ANUAL` no pagan las **dos primeras horas de cada mes**, en cada sede.

- «Primeras» es por fecha y hora de inicio, no por orden en el fichero.
- Si un parte cruza el límite, se cobra solo lo que pasa de las dos horas, a su precio.
- Un cliente que no llega a dos horas recibe una factura de 0,00. Los partes gratis también cuentan en el número de partes de la factura.
- Un parte que acaba en «SIN FACTURAR» no gasta horas.
- Ejemplo: Gestoría Roble tiene en febrero un parte de 90 minutos y otro de 75, a 36,00 la hora. Paga 45 minutos: 27,00.

## Los logs

Añade al `pom.xml` `ch.qos.logback:logback-classic`, que trae SLF4J. Busca la última versión estable en [Maven Central](https://central.sonatype.com/artifact/ch.qos.logback/logback-classic/versions). Desde ese momento el programa necesita librerías para arrancar, y `-cp target/classes` ya no basta:

```bash
mvn compile dependency:copy-dependencies -DincludeScope=runtime
java -Duser.timezone=UTC -cp "target/classes:target/dependency/*" dev.miacademia.billing.Main \
  datos/clientes.csv datos/partes-febrero.csv datos/tarifas.csv datos/descuentos.csv 2026-02
```

En Windows, el separador es `;` en lugar de `:`.

Logback escribe por defecto en la salida normal, la misma que lee Contabilidad. Mándalo a la de errores, como en la lección, y compruébalo añadiendo `2> /dev/null`: la factura tiene que salir igual que antes.

## El build roto

`build-roto/` imprime etiquetas de envío. Hace dos años que nadie lo compila. Tiene cuatro problemas, y cada uno tapa al siguiente. Termina cuando:

- `mvn package` acaba bien y ejecuta un test, sin borrarlo;
- usa Java 25;
- `java -jar target/etiquetas.jar` escribe `Talleres Vega &amp; HijosCentro`.

Antes de tocar una versión, guarda la salida de `mvn dependency:tree -Dverbose` y señala en ella el problema. No cambies el código de `Labels.java`: no es suya la culpa.

## Varios módulos

`varios-modulos/` es de una biblioteca: `rules` calcula cuándo se devuelve un libro y `reports` lo usa en un informe. Al subir la versión, alguien se dejó algo y ya no compila.

1. Haz que `mvn clean test` termine bien desde la raíz. No vale `install`, ni volver a la versión anterior.
2. Ejecuta `mvn -pl reports test` y después `mvn -pl reports -am test`. Escribe en tu cuaderno por qué no hacen lo mismo.
3. Añade un módulo `notices`, con su test. Su clase `dev.miacademia.loans.Notice` tiene `static String text(String book, LocalDate loanedOn)` y devuelve `Devuelve «Nada» antes del 2026-03-17` para un libro prestado el 2 de marzo de 2026. La fecha la calcula `rules`.
4. Ningún módulo hijo escribe la versión de una dependencia: la decide el padre.
5. Añade Maven Wrapper en la raíz de `varios-modulos` y súbelo.

## Qué no practicas aquí

Los comodines de los genéricos, `git bisect` y Gradle solo se comprueban con preguntas. Mockito llega en «Tests de verdad», los logs de un servidor en «Observabilidad y despliegue», y varios hilos a la vez en «Concurrencia y JVM».

## Para tu portfolio

Abre un pull request de `taller-java` a `main` en tu propio repositorio. Su descripción es la pieza que se enseña, porque demuestra que sabes trabajar en código de otros:

- qué fallaba, con las palabras de la oficina, y cómo lo reprodujiste;
- la causa de los dos fallos más interesantes y la prueba que te convenció;
- qué decidiste tú y qué alternativa descartaste;
- qué no has cambiado y qué riesgo queda.

Di que el programa antiguo venía dado y que los fallos estaban puestos para practicar. Di qué parte es tuya. Cuando esté, fusiónalo.
