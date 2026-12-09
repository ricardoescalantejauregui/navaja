# language: es
Característica: DIS-11 Generador clamp() fluido
  Como persona que diseña interfaces adaptables
  Quiero calcular un tamaño que cambie con el ancho del viewport
  Para evitar saltos entre puntos de interrupción

  Antecedentes:
    Dado que estoy en la herramienta "Generador clamp() fluido"

  Escenario: Generar clamp() para una escala tipográfica
    Cuando uso 16 y 24 píxeles entre 320 y 1200 píxeles
    Entonces obtengo un clamp() con rem y vw

  Escenario: Rechazar un tamaño máximo menor que el mínimo
    Cuando el tamaño máximo es menor que el mínimo
    Entonces veo un mensaje que exige un rango creciente

  Escenario: Rechazar un viewport de ancho cero
    Cuando el ancho mínimo del viewport es cero
    Entonces veo un mensaje que exige anchos positivos