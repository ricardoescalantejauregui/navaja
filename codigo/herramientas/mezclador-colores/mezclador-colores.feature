# language: es
Característica: DIS-09 Mezclador de colores
  Como persona que trabaja con diseño visual
  Quiero combinar dos colores con una proporción configurable
  Para crear nuevos tonos de forma controlada

  Antecedentes:
    Dado que estoy en la herramienta "Mezclador de colores"

  Escenario: Mezclar rojo y azul en RGB
    Cuando mezclo dos colores al 50 por ciento en RGB
    Entonces obtengo el color HEX de la mezcla

  Escenario: Rechazar un color HEX inválido
    Cuando mezclo un color que no es hexadecimal válido
    Entonces veo un mensaje que solicita colores HEX válidos

  Escenario: Mezclar rojo y azul por el camino HSL más corto
    Cuando mezclo rojo y azul al 50 por ciento en HSL
    Entonces el tono resultante es magenta

  Escenario: Mezclar al 25 por ciento en RGB
    Cuando doy al primer color una proporción del 25 por ciento
    Entonces el resultado contiene 25 por ciento del primer color