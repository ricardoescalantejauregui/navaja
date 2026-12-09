# language: es
Característica: DEV-31 Escapar cadenas
  Como persona desarrolladora
  Quiero convertir texto en un literal de cadena para mi lenguaje
  Para incluirlo sin alterar su contenido

  Antecedentes:
    Dado que estoy en la herramienta "Escapar cadenas"

  Escenario: Escapar y recuperar una cadena para C#
    Cuando escapo y después desescapo una cadena para C#
    Entonces el texto original se conserva exactamente

  Escenario: Rechazar un literal JSON inválido
    Cuando intento desescapar un literal JSON mal formado
    Entonces veo un mensaje que indica que el literal no es válido

  Escenario: Escapar comillas, barras y saltos de línea
    Cuando escapo texto con comillas y caracteres de control
    Entonces el literal contiene las secuencias de escape correctas

  Escenario: Conservar los formatos HTML y URL
    Cuando escapo y desescapo texto en HTML o URL
    Entonces el texto original se conserva exactamente