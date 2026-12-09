# language: es
Característica: DEV-12 Base64 de texto
  Como persona desarrolladora
  Quiero codificar o decodificar texto Base64
  Para intercambiar texto de forma compatible

  Antecedentes:
    Dado que estoy en la herramienta "Base64 de texto"

  Escenario: Codificar acentos en UTF-8
    Cuando codifico "ñandú" con la variante estándar
    Entonces obtengo "w7FhbmTDug=="

  Escenario: Rechazar caracteres Base64 inválidos
    Cuando decodifico "a$b"
    Entonces veo un mensaje de Base64 inválido

  Escenario: Decodificar Base64 URL sin relleno
    Cuando decodifico "Pj4-Pz8_" con la variante URL
    Entonces obtengo ">>>???"