# Auditar el portal de una gestoría

Una API pequeña que ya funciona y que nadie ha revisado. Encuentras qué deja hacer, lo demuestras y lo arreglas. Es el reto de «Seguridad web»: otro problema, sin tests preparados y sin ayuda.

**Se hace en el ordenador, no en la app.** Comprueba qué sabes ver un mes después, no cuánto recuerdas de la guía.

## Para qué sirve

Una gestoría tiene un portal donde cada cliente ve sus documentos: declaraciones, contratos, nóminas. Lo hizo un conocido y «va bien». Antes de dar acceso a 400 clientes, la gerente quiere que alguien de fuera lo mire y le diga, sin rodeos, qué puede pasar y qué hay que cambiar.

La gestoría es un supuesto. El código es inventado y tiene fallos a propósito: no lo uses de base para nada.

## Qué vas a aprender

- Si sabes encontrar fallos de seguridad en un código que no es tuyo.
- Si sabes demostrarlos y arreglarlos sin romper lo que funcionaba.
- Qué se te ha olvidado, para repasarlo.

## Qué necesitas

- Tu repositorio `helpdesk-ia`, con el proyecto de este módulo terminado, JDK 25 y Maven. No hace falta Docker.
- Entre 2 y 3 horas seguidas. Si a las 3 horas no has terminado, para: lo que falte es el resultado.

## Cómo empezar

En Windows, usa Git Bash. Desde la raíz de tu repositorio:

```bash
git switch main
git pull
git switch -c reto-1-5
mkdir -p retos/portal/src/main/java/dev/miacademia/portal
mkdir -p retos/portal/src/test/java/dev/miacademia/portal
```

Copia los dos ficheros de la sección «El portal» y guárdalos en un commit antes de cambiar nada: así se verá qué arreglaste. Arráncalo con `mvn spring-boot:run` desde `retos/portal` y entra en `http://localhost:8080/login` con las personas que salen en el código.

**Las reglas del reto.** Sin lecciones, sin mirar tu código de HelpDesk IA y sin IA, tampoco la que autocompleta en el editor. La documentación oficial enlazada en cada objetivo sí se puede consultar. Trabaja solo en `retos/portal` y solo contra tu propio ordenador.

**Qué haces a mano.** Todo. Cada objetivo dice con qué apoyo:

- **A mano, con la documentación oficial:** escribes tú, consultando solo los enlaces que se indican y las páginas que cuelgan de ellos.
- **A mano, con la guía de la academia:** escribes tú, con la sección de esta página que se indica.

## Objetivos

### Los compruebas tú

- [ ] **El informe, antes de tocar nada.** `INFORME.md` lista cada fallo con qué norma incumple, quién podría aprovecharlo y cómo, ordenados por gravedad. Lo has escrito antes de mirar el final de esta página.
  - **A mano, con la guía de la academia:** la sección «Las normas» de esta página.
  - **A mano, con la documentación oficial:** [los diez riesgos en APIs](https://api-security.owasp.org/editions/2023/en/0x11-t10/) de OWASP, como lista de repaso.
- [ ] **Demostrado.** Por cada fallo de permisos hay un test que falla con el código original y pasa con el tuyo.
  - **A mano, con la documentación oficial:** [probar con MockMvc](https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/index.html) en Spring Security.
- [ ] **Cada cliente, lo suyo.** Ninguna ruta enseña ni cambia un documento ajeno, y un cliente no puede firmar.
  - **A mano, con la documentación oficial:** [autorizar peticiones](https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html) en Spring Security.
- [ ] **Ninguna otra web.** La sesión de un cliente no sirve desde otra página, ni para leer ni para cambiar. El formulario de entrada sigue funcionando.
  - **A mano, con la documentación oficial:** [CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html) y [CORS](https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html) en Spring Security.
- [ ] **Nada que robar por el camino.** Quien lea el código o el log no consigue ninguna contraseña ni el contenido de un documento.
  - **A mano, con la documentación oficial:** [guardar contraseñas](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html) en Spring Security.
- [ ] **Publicado y explicado.** La rama está en GitHub y el informe dice qué has arreglado, qué no has comprobado y qué harías antes de abrirlo a 400 personas.
  - **A mano, con la guía de la academia:** la sección «Para tu portfolio» de esta página.

## Las normas

1. Un cliente ve y cambia **solo** sus documentos. Los demás no existen para él.
2. Un cliente puede cambiar el título y el texto. **Firmar** es cosa de la gestora.
3. La gestora ve todos los documentos y puede firmarlos, también con su dirección, no solo en la exportación.
4. La exportación es solo para la gestora.
5. Solo el propio portal usa la sesión de quien ha entrado. No hay otra web que lo necesite.
6. Lo que nadie ha decidido está cerrado.

La norma 3 no se cumple, y no es un agujero: falta una función. Añádela sin abrir otra cosa.

## El portal

`retos/portal/pom.xml`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
    <relativePath/>
  </parent>
  <groupId>dev.miacademia</groupId>
  <artifactId>portal</artifactId>
  <version>1.0.0-SNAPSHOT</version>
  <properties><java.version>25</java.version></properties>
  <dependencies>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-webmvc</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-webmvc-test</artifactId><scope>test</scope></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security-test</artifactId><scope>test</scope></dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin><groupId>org.springframework.boot</groupId><artifactId>spring-boot-maven-plugin</artifactId></plugin>
    </plugins>
  </build>
</project>
```

`retos/portal/src/main/java/dev/miacademia/portal/Portal.java`:

```java
package dev.miacademia.portal;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.cors.*;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
@RestController
public class Portal {

    private static final Logger log = LoggerFactory.getLogger(Portal.class);

    static class Document {
        public int id;
        public String owner;
        public String title;
        public String text;
        public boolean signed;

        Document(int id, String owner, String title, String text) {
            this.id = id; this.owner = owner; this.title = title; this.text = text;
        }
    }

    private final Map<Integer, Document> documents = new ConcurrentHashMap<>();

    Portal() {
        documents.put(1, new Document(1, "carmen", "Declaración 2026", "Ingresos: 23.400 €"));
        documents.put(2, new Document(2, "jorge", "Contrato de alquiler", "Calle Mayor 4"));
    }

    public static void main(String[] args) {
        SpringApplication.run(Portal.class, args);
    }

    @Bean
    UserDetailsService people() {
        return new InMemoryUserDetailsManager(
                User.withUsername("carmen").password("{noop}carmen y sus papeles").roles("CLIENT").build(),
                User.withUsername("jorge").password("{noop}jorge y sus papeles").roles("CLIENT").build(),
                User.withUsername("gestora").password("{noop}los papeles de todos").roles("MANAGER").build());
    }

    @Bean
    SecurityFilterChain security(HttpSecurity http) throws Exception {
        var cors = new CorsConfiguration();
        cors.setAllowedOriginPatterns(List.of("*"));
        cors.setAllowedMethods(List.of("GET", "PATCH"));
        cors.setAllowedHeaders(List.of("*"));
        cors.setAllowCredentials(true);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);
        return http
                .cors(c -> c.configurationSource(source))
                .csrf(c -> c.disable())
                .authorizeHttpRequests(rules -> rules
                        .requestMatchers("/documents/**").authenticated()
                        .requestMatchers("/export").hasRole("MANAGER")
                        .anyRequest().permitAll())
                .formLogin(Customizer.withDefaults())
                .build();
    }

    @GetMapping("/documents")
    List<Document> list(Authentication who) {
        return documents.values().stream().filter(document -> document.owner.equals(who.getName())).toList();
    }

    @GetMapping("/documents/{id}")
    Document find(@PathVariable int id) {
        var document = documents.get(id);
        if (document == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return document;
    }

    @PatchMapping("/documents/{id}")
    Document change(@PathVariable int id, @RequestBody Map<String, Object> changes, Authentication who) {
        log.info("{} changes document {}: {}", who.getName(), id, changes);
        var document = find(id);
        if (!document.owner.equals(who.getName())) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        if (changes.containsKey("title")) document.title = (String) changes.get("title");
        if (changes.containsKey("text")) document.text = (String) changes.get("text");
        if (changes.containsKey("signed")) document.signed = (Boolean) changes.get("signed");
        return document;
    }

    @GetMapping("/export")
    Collection<Document> export() {
        return documents.values();
    }

    @GetMapping("/export/{owner}")
    List<Document> exportOne(@PathVariable String owner) {
        return documents.values().stream().filter(document -> document.owner.equals(owner)).toList();
    }
}
```

## Qué no comprueba

La base de datos, los intentos repetidos, las sesiones con varios servidores ni los plazos de borrado. Que no estén en este código también puede ir en tu informe. Tampoco la parte con agente: aquí todo va a mano.

## Cuando termines

Compara tu informe con esta lista. Ábrela solo con el tuyo ya guardado en un commit.

<details>
<summary>Los fallos que tiene el portal</summary>

1. `GET /documents/{id}` no mira de quién es: cualquier cliente lee los de otro.
2. `/export/{owner}` no encaja con ninguna regla y termina en `permitAll()`: se lee **sin entrar**. Es el más grave.
3. Un cliente puede firmar su propio documento con `{"signed": true}`.
4. CSRF está desactivado en una aplicación con sesión en cookie.
5. CORS acepta cualquier origen con credenciales: otra web puede leer los documentos de quien tenga la sesión abierta. Que lo consiga depende del navegador: la cookie no dice `SameSite`, y algunos la tratan como `Lax`. No es una protección que hayas puesto tú.
6. Las contraseñas están en claro en el código, con `{noop}`, y ya están en Git: hay que cambiarlas, no solo esconderlas.
7. El log escribe el contenido de cada cambio.

El `PATCH` sí comprueba el dueño, pero llama a `find`. Si arreglas `find`, revisa que los dos sigan de acuerdo.

Si has encontrado cinco o más, y entre ellas las tres primeras, el objetivo del informe está cumplido. Si te ha faltado la segunda, repasa «cerrado por defecto».

</details>

## Para tu portfolio

`INFORME.md` es la pieza que se enseña: en una página, para alguien que no programa. Qué puede pasar, qué has cambiado y qué queda. Añade al final **qué encontraste sin ayuda y qué no viste**. Di que el portal es un ejercicio con fallos puestos a propósito.

Desde la raíz del repositorio:

```bash
git add retos/portal
git commit -m "feat: audit and fix the portal"
git push -u origin reto-1-5
```

Cierra el reto en la app con el enlace a esa carpeta. Marca solo lo que cumples: si falta algo, la app lo apunta como «por reforzar» y te lo propone otra vez dentro de un mes.
