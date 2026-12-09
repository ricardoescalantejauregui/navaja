# language: es
Característica: DEV-33 Generador de slug
  Como persona que publica contenido en la web
  Quiero convertir un título en un slug legible
  Para usarlo como parte de una dirección

  Antecedentes:
    Dado que estoy en la herramienta "Generador de slug"

  Escenario: Convertir un título con acentos y signos
    Cuando convierto "¡Hola, Mañana Ñu!"
    Entonces obtengo "hola-manana-nu"

  Escenario: Reemplazar separadores consecutivos por un guion
    Cuando convierto "Hola --- mundo"
    Entonces obtengo "hola-mundo"

  Escenario: Dejar vacío un texto sin letras ni números
    Cuando convierto solo signos y emojis
    Entonces el slug queda vacío