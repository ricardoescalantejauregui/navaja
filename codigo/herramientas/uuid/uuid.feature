# language: es
Característica: DEV-22 Generador UUID, ULID y NanoID
  Como persona desarrolladora
  Quiero generar identificadores aleatorios seguros
  Para usarlos en mis proyectos sin enviar datos fuera del navegador

  Antecedentes:
    Dado que estoy en la herramienta "Generador UUID, ULID y NanoID"

  Escenario: Generar UUID v4
    Cuando elijo "UUID v4" y genero un identificador
    Entonces veo un UUID v4 con versión y variante válidas

  Escenario: Generar UUID v7
    Cuando elijo "UUID v7" y genero un identificador
    Entonces veo un UUID v7 con marca de tiempo y variante válidas

  Escenario: Generar ULID
    Cuando elijo "ULID" y genero un identificador
    Entonces veo un ULID de 26 caracteres

  Escenario: Generar NanoID
    Cuando elijo "NanoID" y genero un identificador
    Entonces veo un NanoID URL-safe de 21 caracteres

  Escenario: Rechazar una cantidad fuera del rango permitido
    Cuando solicito 1001 identificadores
    Entonces veo un mensaje que exige una cantidad entre 1 y 1000

  Escenario: Rechazar la falta de aleatoriedad segura
    Dado que la API criptográfica no está disponible
    Cuando intento generar un identificador
    Entonces veo un mensaje que indica que no se puede generar aleatoriedad segura