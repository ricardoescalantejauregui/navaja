# language: es
Característica: DEV-24 Generador Lorem ipsum
  Como persona que diseña o desarrolla una interfaz
  Quiero generar texto de relleno en el idioma y la cantidad que necesito
  Para revisar diseños y contenido de ejemplo

  Antecedentes:
    Dado que estoy en la herramienta "Generador Lorem ipsum"

  Escenario: Generar palabras en español
    Cuando solicito 12 palabras en español
    Entonces el resultado contiene exactamente 12 palabras

  Escenario: Rechazar una cantidad fuera del rango
    Cuando solicito 0 frases
    Entonces veo un mensaje que exige una cantidad entre 1 y 1000

  Escenario: Generar exactamente un párrafo
    Cuando solicito 1 párrafo en latín
    Entonces el resultado contiene exactamente 1 párrafo