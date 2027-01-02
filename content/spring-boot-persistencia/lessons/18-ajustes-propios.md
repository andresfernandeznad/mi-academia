---
id: ajustes-propios
title: "Tus propios ajustes, comprobados al arrancar"
minutes: 7
sources:
  - https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties
  - https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties.relaxed-binding
outside:
  open: "La guía del taller «El almacén que nadie mantiene», en tu ordenador."
  how: "Objetivo «Que arranque». Uno de los errores de arranque se entiende mejor con esta lección."
  learn: "A relacionar un fallo raro con una propiedad que nadie lee."
  workshop: true
---
## Por qué importa

La agenda manda SMS a través de otra empresa. Hacen falta una dirección, una clave y un plazo de espera. Si un servidor se queda sin uno de los tres, hay dos momentos para enterarse: al desplegar o cuando un cliente no recibe su aviso.

## Idea central

**Agrupa los ajustes que van juntos en un `record`:**

```java
@ConfigurationProperties("sms")
@Validated
record SmsSettings(
        @NotNull URI endpoint,
        @NotBlank String apiKey,
        @DefaultValue("3s") Duration timeout) {
}
```

```properties
sms.endpoint=https://sms.example.com/v1
sms.api-key=${SMS_API_KEY}
sms.timeout=2s
```

Se activa con `@ConfigurationPropertiesScan` junto a `@SpringBootApplication`, y se pide en el constructor como cualquier otra pieza. Para las anotaciones `@NotNull` y `@NotBlank` hace falta `spring-boot-starter-validation`.

Frente a repartir `@Value("${sms.endpoint}")` por las clases, ganas tres cosas:

- **Se comprueba al arrancar.** Con `@Validated`, si falta la dirección, no arranca y dice cuál falta.
- **Con tipos.** `2s` ya es un `Duration` y la dirección, una `URI`. Una errata no viaja hasta el primer SMS.
- **En un test** es un objeto normal: `new SmsSettings(uri, "test", Duration.ofSeconds(1))`.

**Cómo se emparejan los nombres.** El componente `apiKey` se escribe `api-key` en el fichero. Como variable de entorno, la forma documentada va en mayúsculas, con `_` en vez de punto y **sin los guiones**: `SMS_APIKEY`. Spring Boot también acepta `SMS_API_KEY`. Guiones y mayúsculas dan igual; una letra de más o de menos, no.

**Sin `@Validated`, un nombre mal escrito no da ningún error.** El componente se queda en `null`, y Spring Boot no protesta por la propiedad que sobra. El fallo aparece más tarde y en otro sitio, con un mensaje que no menciona la configuración. Ante un `null` que no debería estar, compara letra a letra el prefijo y el nombre con el fichero.

**Qué valor por defecto poner.** Uno solo cuando sea bueno en todas partes, como un plazo. Una dirección o una clave no tienen un valor bueno por defecto.

## Error típico

Darle a un secreto un valor por defecto «para que arranque». En producción arrancará también, apuntando a donde no debe.

Las IA escriben a menudo `@Value` en un campo, repetido en tres clases. Funciona, pero si se cambia el nombre, el compilador no avisa en ninguna. Pide un `record` con `@ConfigurationProperties`.

## Fuentes

- [Spring Boot: Type-safe Configuration Properties](https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties)
- [Spring Boot: relaxed binding](https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties.relaxed-binding)
