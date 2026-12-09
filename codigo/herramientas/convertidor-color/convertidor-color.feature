# language: es
Característica: DIS-01 Convertidor de color
  Como persona que trabaja con diseño visual
  Quiero convertir un color entre formatos comunes
  Para usar sus valores en diferentes herramientas y estilos

  Antecedentes:
    Dado que estoy en la herramienta "Convertidor de color"

  Escenario: Convertir rojo a formatos CSS
    Cuando convierto "#FF0000"
    Entonces veo rgb(255 0 0) y hsl(0 100% 50%)

  Escenario: Rechazar un color no válido
    Cuando convierto "color-desconocido"
    Entonces veo un mensaje que pide un color CSS válido

  Escenario: Conservar transparencia
    Cuando convierto un color con canal alfa
    Entonces el alfa aparece en las salidas compatibles