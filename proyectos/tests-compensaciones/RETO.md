# La suite que siempre daba la razón

Cinco tests para el programa de una biblioteca. Cuatro llevan un año en verde y el quinto falla por las mañanas. Los lectores dicen que las multas no cuadran. Arreglas primero los tests y después el programa. Es el reto de «Tests de verdad»: otro problema, sin corrector y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes hacer un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

La bibliotecaria de un pueblo cobra 10 céntimos por día de retraso. Es poco dinero y mucha discusión: a unos se les cobra de menos, otros se llevan cuatro libros y hay quien dice que nunca le llegó el aviso. «Pues los tests pasan», contestó quien hizo el programa.

La biblioteca es un supuesto.

## Qué vas a aprender

- Si distingues un test que comprueba algo de uno que solo lo parece.
- Si sacas los casos de una regla, con sus fronteras y su calendario.
- Si encuentras por qué un test falla a veces.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, [JDK 25](https://adoptium.net/temurin/releases/?version=25) y [Maven](https://maven.apache.org/install.html) 3.9 o superior. No hacen falta Docker ni Node.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

En Windows, usa Git Bash. Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-2-2
mkdir -p retos/biblioteca/src/main/java/library retos/biblioteca/src/test/java/library
cd retos/biblioteca
```

Copia ahí los tres ficheros de la sección «El programa» y ejecuta `mvn test`. Haz un *commit* antes de tocar nada.

**Las reglas del reto.** Sin lecciones, sin mirar tus tests de HelpDesk IA y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **Qué le pasa a cada uno.** Antes de cambiar nada, el README dice, de cada uno de los cinco tests, qué fallo del programa dejaría pasar. Del que falla a veces, cuándo falla y con qué orden lo has repetido.
  - **A mano, con la guía de la academia:** la sección «Las reglas» de esta página.
- [ ] **Una suite que no depende del día.** Pasa a cualquier hora, en cualquier orden y en cualquier zona horaria, sin esperar ni leer el reloj del ordenador. Lo has comprobado con dos zonas.
  - **A mano, con la documentación oficial:** [`Clock`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Clock.html) en Java.
- [ ] **Cada regla, con sus fronteras.** Los resultados están escritos a mano y el nombre de cada test dice la regla.
  - **A mano, con la documentación oficial:** [tests parametrizados](https://docs.junit.org/6.1.2/writing-tests/parameterized-classes-and-tests.html) en JUnit.
- [ ] **Los fallos del programa.** Tus tests han encontrado los que hay y los has arreglado, cada uno en su *commit* y sin tocar el test mientras tanto.
  - **A mano, con la guía de la academia:** la sección «Las reglas» de esta página. Cuando creas que están todos, abre «Cuántos fallos hay».
- [ ] **Alguien se entera.** Has hecho los diez cambios de la sección «Diez cambios», de uno en uno, y al menos nueve rompen algún test. El README dice cuáles no.
  - **A mano, con la guía de la academia:** la sección «Diez cambios» de esta página, cuando tengas los demás.
- [ ] **Publicado y explicado.** La rama está en GitHub, y el README cuenta también qué no has comprobado.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Las reglas

Son las del cartel de la biblioteca. Mandan sobre el código.

1. Cada persona puede tener **tres libros** a la vez. El cuarto, `IllegalStateException`. Al devolver uno, puede llevarse otro.
2. Un libro se devuelve, como tarde, **14 días después**, contando días del calendario del pueblo. Da igual a qué hora se llevó: ese día vale entero, hasta medianoche.
3. Cada día de retraso cuesta 10 céntimos, hasta un máximo de 3 €. Devolver antes no cuesta nada ni da dinero.
4. El día antes se envía **un** mensaje por persona, aunque tenga que devolver varios: «Mañana devuelves 1 libro», «Mañana devuelves 2 libros».
5. Si un mensaje no se puede enviar, los demás salen igual. `remind` dice cuántos han salido.

El pueblo está en España.

## El programa

`pom.xml`:

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>retos</groupId>
  <artifactId>biblioteca</artifactId>
  <version>1</version>
  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.assertj</groupId>
      <artifactId>assertj-core</artifactId>
      <version>3.27.7</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.mockito</groupId>
      <artifactId>mockito-core</artifactId>
      <version>5.24.0</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.6.1</version>
      </plugin>
    </plugins>
  </build>
</project>
```

`src/main/java/library/Loans.java`:

```java
package library;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** The loans of the library of the town. */
class Loans {

  interface Messages {
    void send(String phone, String text);
  }

  record Loan(String phone, String book, Instant takenAt) {}

  private static final ZoneId TOWN = ZoneId.of("Europe/Madrid");

  private final Messages messages;
  private final Clock clock;
  private final List<Loan> open = new ArrayList<>();

  Loans(Messages messages, Clock clock) {
    this.messages = messages;
    this.clock = clock;
  }

  Loan lend(String phone, String book) {
    if (open.stream().filter(loan -> loan.phone().equals(phone)).count() > 3) throw new IllegalStateException("Ya tiene tres libros");
    Loan loan = new Loan(phone, book, clock.instant());
    open.add(loan);
    return loan;
  }

  /** Takes the book back, and says what has to be paid, in cents. */
  int giveBack(Loan loan) {
    open.remove(loan);
    long late = Duration.between(loan.takenAt(), clock.instant()).toDays() - 14;
    return (int) Math.clamp(late * 10, 0, 300);
  }

  /** Reminds who has to give something back tomorrow. Returns how many messages it has sent. */
  int remind() {
    LocalDate tomorrow = LocalDate.now(clock.withZone(TOWN)).plusDays(1);
    Map<String, Integer> books = new LinkedHashMap<>();
    for (Loan loan : open) {
      if (loan.takenAt().atZone(TOWN).toLocalDate().plusDays(14).equals(tomorrow)) books.merge(loan.phone(), 1, Integer::sum);
    }
    books.forEach((phone, count) -> messages.send(phone, "Mañana devuelves " + count + (count == 1 ? " libro" : " libros")));
    return books.size();
  }
}
```

`src/test/java/library/LoansTest.java`:

```java
package library;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class LoansTest {

  static Loans.Messages messages = mock();
  static Loans loans = new Loans(messages, Clock.systemDefaultZone());

  @Test
  void test1() {
    Loans.Loan loan = loans.lend("600111222", "Platero y yo");
    assertThat(loan != null);
  }

  @Test
  void limit() {
    try {
      for (int i = 0; i < 4; i++) loans.lend("600333444", "Libro " + i);
    } catch (IllegalStateException e) {
      assertThat(e).hasMessageContaining("tres");
    }
  }

  @Test
  void fine() {
    Instant taken = Instant.now().minus(Duration.ofDays(20));
    long late = Duration.between(taken, Instant.now()).toDays() - 14;
    assertThat(loans.giveBack(new Loans.Loan("600111222", "Marianela", taken))).isEqualTo((int) late * 10);
  }

  @Test
  void oneDayLate() {
    Instant noon = LocalDate.now().minusDays(15).atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant();
    assertThat(loans.giveBack(new Loans.Loan("600111222", "Niebla", noon))).isEqualTo(10);
  }

  @Test
  void remind() {
    loans.lend("600555666", "La colmena");
    assertThat(loans.remind()).isGreaterThanOrEqualTo(0);
  }
}
```

## Cuántos fallos hay

<details>
<summary>Ábrelo cuando creas que los has encontrado todos</summary>

Son tres, y cada uno rompe una regla distinta. Si tienes menos, vuelve a las reglas y busca la que no tiene un test en su frontera.

</details>

## Diez cambios

<details>
<summary>Ábrelo cuando tu suite esté terminada</summary>

Haz cada cambio en el programa ya arreglado, ejecuta los tests y deshazlo:

1. Se pueden tener cuatro libros.
2. Solo se pueden tener dos.
3. Al devolver un libro, sigue contando.
4. El límite es para toda la biblioteca, y no por persona.
5. El plazo es de 15 días.
6. La multa no tiene máximo.
7. Devolver antes da una multa negativa.
8. Los días son los de UTC.
9. Cada mensaje dice siempre «1 libro».
10. `remind` cuenta también los mensajes que no salieron.

</details>

## Qué no comprueba

La base de datos, los contratos, la pantalla y el navegador. Tampoco la integración continua ni la parte con agente: aquí todo va a mano.

## Para tu portfolio

En `retos/biblioteca/README.md`: qué dejaba pasar cada test, los fallos que encontraste con su caso más pequeño, cuántos de los diez cambios notó tu suite y **qué te costó sin ayuda**. Di que la biblioteca es un supuesto.

Desde la raíz del repositorio:

```bash
git add retos/biblioteca
git commit -m "test: make the suite of the library tell the truth"
git push -u origin reto-2-2
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
