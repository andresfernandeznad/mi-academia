---
id: clases-con-estado
title: "Escribir una clase que se protege sola"
minutes: 9
sources:
  - https://dev.java/learn/language/oop/inheritance/
  - https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html
---
## Por qué importa

Una cuenta tiene saldo negativo y nadie sabe cómo. Hay un `setSaldo` público y lo llaman doce clases. Si la regla «no baja de cero» viviera dentro de la cuenta, no habría doce sospechosas.

## Idea central

Un `record` va bien para datos que no cambian. Cuando algo **cambia con reglas**, hace falta una clase que las cumpla siempre:

```java
public final class Cuenta {
    private final String iban;
    private BigDecimal saldo = BigDecimal.ZERO;

    public Cuenta(String iban) {
        this.iban = Objects.requireNonNull(iban);
    }

    public void retirar(BigDecimal importe) {
        if (importe.signum() <= 0) throw new IllegalArgumentException("Importe no válido: " + importe);
        if (saldo.compareTo(importe) < 0) throw new SaldoInsuficiente(iban);
        saldo = saldo.subtract(importe);
    }
}
```

No hay `setSaldo`. Se ofrece **lo que se puede hacer**, no los campos. El constructor tampoco deja crear una cuenta a medias.

**Visibilidad,** de menos a más: `private`, sin palabra (solo el mismo paquete), `protected` (paquete y subclases) y `public`. Empieza por la menor: lo que es público lo usará alguien.

**`static`** es de la clase, no del objeto: hay uno para todos. Va bien para constantes y funciones sin estado. Un campo `static` que cambia es una variable global. **`final`** en un campo impide asignarlo otra vez, pero si es una lista, la lista sí puede cambiar.

**Java pasa copias de las referencias.** Dos variables pueden apuntar al mismo objeto:

```java
List<String> mia = cita.notas();
mia.add("Llega tarde");     // también ha cambiado la cita
```

Si no quieres eso, devuelve `List.copyOf(notas)`.

**Clase abstracta o interfaz.** La interfaz dice qué se puede hacer. La clase abstracta, además, comparte código y estado entre sus hijas. Solo se puede heredar de una, así que empieza por la interfaz.

**`equals` y `hashCode` a mano.** Un `record` los genera. En una clase los escribes tú, con los mismos campos:

```java
@Override public boolean equals(Object o) {
    return o instanceof Cuenta otra && iban.equals(otra.iban);
}
@Override public int hashCode() { return iban.hashCode(); }
@Override public String toString() { return "Cuenta[" + iban + "]"; }
```

Usa campos que **no cambian**. Un `HashMap` coloca cada clave según su `hashCode` al entrar. Si luego cambia, la busca en otro sitio y no la encuentra, aunque siga dentro. `toString` es lo que verás en los logs y en los tests: merece la línea.

## Error típico

Generar *getters* y *setters* de todo nada más crear la clase. Con eso, los campos son públicos con más pasos, y cada regla se repite fuera o se olvida. Las IA lo hacen por costumbre.

El otro es devolver la lista interna. `pedido.lineas().clear()` vacía el pedido sin pasar por ninguna regla y sin dejar rastro.

## Fuentes

- [dev.java: Inheritance](https://dev.java/learn/language/oop/inheritance/)
- [Javadoc de Object](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html)
