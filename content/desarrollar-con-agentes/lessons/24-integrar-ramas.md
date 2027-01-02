---
id: integrar-ramas
title: "Juntar ramas y resolver conflictos"
minutes: 8
sources:
  - https://git-scm.com/docs/git-merge#_how_conflicts_are_presented
  - https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging
outside:
  open: "La guía del taller «El programa que dejó otro», en tu ordenador, junto a tu agente."
  how: "Encarga dos cambios en paralelo con dos worktrees que toquen el mismo método, júntalos y resuelve el conflicto a mano."
  learn: "A conservar la intención de los dos cambios y a comprobar el resultado unido."
  workshop: true
---
## Por qué importa

Dos agentes terminan a la vez. Cada rama funciona. Al juntarlas, Git marca un conflicto en siete líneas y una de las dos reglas va a desaparecer si eliges deprisa.

## Idea central

Tu rama envejece mientras `main` avanza. Tráete lo nuevo a menudo, y siempre antes de entregar:

```bash
git fetch origin
git merge origin/main
```

Si dos cambios tocan las mismas líneas, Git para y te deja los dos:

```java
<<<<<<< HEAD
    return precio.menos(descuento);
=======
    return precio.conIva();
>>>>>>> origin/main
```

Arriba, lo tuyo; abajo, lo que llega. **La respuesta casi nunca es uno de los dos.** La pregunta es qué quería conseguir cada cambio:

```bash
git log --merge --oneline -- Precio.java   # los commits de los dos lados que lo tocaron
git show a1f3c2                            # el motivo de uno
```

Después escribe el código que cumple **las dos intenciones**, `precio.menos(descuento).conIva()`, y fíjate en que el orden es una decisión: si no la sabes, pregunta. Quita las marcas y termina:

```bash
git diff --check                # avisa si queda alguna marca
mvn test                        # los tests de los dos
git add Precio.java && git commit
```

`git merge --abort` vuelve a antes de empezar. Úsalo sin reparo si te pierdes.

**El conflicto que Git no ve** es el peor. Tú cambias `total()` para que incluya el IVA; otra rama añade una pantalla que le suma el IVA. Son líneas distintas, así que se fusiona sin avisar y cobra de más. Solo lo detectan los tests, ejecutados **después** de juntar.

**¿Y `rebase`?** Vuelve a aplicar tus commits encima de `main`, como si los hubieras hecho hoy. Deja la historia recta, a cambio de reescribirla. Regla sencilla: solo en una rama que no usa nadie más. Sigue lo que haga tu equipo.

Un agente resuelve bien los conflictos mecánicos. Dale la intención de cada lado, pídele que explique el resultado y revisa tú ese fichero entero.

## Error típico

«Aceptar lo mío» en todo para acabar antes. Compila, los tests de tu rama pasan y el cambio de tu compañera ha desaparecido sin que nadie lo vea.

Las IA hacen algo parecido: se quedan con una versión y, si el test del otro lado falla, **lo adaptan**. Al terminar, comprueba que no ha cambiado ningún test.

## Fuentes

- [Git: resolver conflictos](https://git-scm.com/docs/git-merge#_how_conflicts_are_presented)
- [Pro Git: fusionar](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
