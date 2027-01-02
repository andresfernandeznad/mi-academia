---
id: cuanto-cuesta
title: "Cuánto cuesta, y cómo saberlo antes"
minutes: 9
sources:
  - https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html
  - https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html
---
## Por qué importa

La escuela de cocina paga 400 € al mes. En marzo llegan 2.900. Alguien dejó encendido un entorno de pruebas con las mismas máquinas que producción, y los logs en modo detalle. Nadie lo vio hasta la factura.

## Idea central

**Se paga por cuatro cosas.** Busca siempre en este orden, que es casi el del dinero:

1. **Lo encendido,** aunque nadie lo use: máquinas, bases de datos, balanceadores, NAT. Se cuenta por horas. Un mes tiene unas 730.
2. **Lo guardado:** discos, copias, ficheros, logs. Crece solo.
3. **Lo que sale:** los datos que van de la nube a internet, y entre zonas. Entrar suele ser gratis.
4. **Las llamadas:** céntimos por miles. Poco, hasta que un bucle hace millones.

**Estimar es multiplicar, con los números escritos.** Por ejemplo, con precios inventados:

```text
2 copias × 0,05 €/h × 730 h           =  73 €
base de datos, dos zonas: 0,14 × 730  = 102 €
balanceador: 0,03 × 730               =  22 €
salida: 300 GB × 0,09 €               =  27 €
logs: 50 GB × 0,50 €                  =  25 €
                                 total  249 €/mes
```

Los precios se sacan de la calculadora oficial **el mismo día y para tu región**. Lo que de verdad se discute son las cantidades. Haz dos columnas: hoy y con diez veces más gente. Te dirá qué línea se dispara.

Y el número que entiende quien decide: **cuánto cuesta cada cliente**. 249 € entre 2.000 alumnos son 12 céntimos al mes.

**Donde suele estar el desperdicio:**

- Máquinas grandes al 5 % de CPU.
- Pruebas encendidas de noche y en fin de semana. Apagarlas ahorra dos tercios.
- Discos y direcciones que nadie usa, de máquinas que ya no existen.
- Logs de depuración guardados para siempre.
- Un NAT por el que pasa todo lo que va al almacén de ficheros, cuando hay un camino privado gratis.

**Que no te enteres por la factura:**

- Una **etiqueta** en cada cosa, con el proyecto y el entorno. Sin ellas nadie sabe de quién es un gasto.
- Un **presupuesto con aviso**, mejor por previsión que por lo ya gastado. Avisa: no corta.
- Mirar el coste por servicio una vez al mes, y comparar.

**Descuentos por compromiso:** pagar uno o tres años por adelantado baja bastante el precio. Solo cuando ya sabes tu mínimo. Comprometerse con el tamaño equivocado es pagar el error tres años.

## Error típico

Optimizar las funciones, que son 3 €, con una base de datos de 900 € parada al lado. Ordena por importe y empieza por arriba.

Una IA da precios de memoria, de otro año y de otra región. Que ponga las cantidades; los precios, de la página oficial.

## Fuentes

- [AWS: optimizar el coste](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html)
- [AWS: presupuestos con aviso](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)
