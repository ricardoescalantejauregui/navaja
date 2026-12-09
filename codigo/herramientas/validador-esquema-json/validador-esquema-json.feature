# language: es
Característica: DEV-04 Validador JSON Schema
  Como persona desarrolladora
  Quiero validar un documento JSON contra un esquema
  Para detectar datos inválidos antes de procesarlos

  Antecedentes:
    Dado que estoy en la herramienta "Validador JSON Schema"

  Escenario: Validar un documento que cumple el esquema
    Cuando valido JSON con tipo, propiedades requeridas y límites numéricos
    Entonces veo que el documento es válido

  Escenario: Informar propiedades requeridas ausentes con su ruta
    Cuando valido un objeto sin una propiedad requerida
    Entonces veo un error que identifica la ruta de la propiedad

  Escenario: Rechazar un patrón que supera el tiempo límite
    Cuando valido una cadena con un patrón que tarda más de 500 ms
    Entonces el Worker se detiene y veo un mensaje de tiempo agotado