# language: es
Característica: DEV-14 Codificador de URL
  Como persona desarrolladora
  Quiero codificar o decodificar texto para una URL
  Para conservar los datos al transmitirlos

  Antecedentes:
    Dado que estoy en la herramienta "Codificador de URL"

  Escenario: Codificar un componente con acentos
    Cuando codifico "café con leche" como componente
    Entonces obtengo "caf%C3%A9%20con%20leche"

  Escenario: Rechazar una secuencia porcentual inválida
    Cuando decodifico "%E0%A4%A"
    Entonces veo un mensaje de URL inválida

  Escenario: Conservar la estructura de una URL completa
    Cuando codifico una URL completa con parámetros
    Entonces los separadores de la dirección se conservan