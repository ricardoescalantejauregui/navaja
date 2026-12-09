# language: es
Característica: DIS-12 Probador de fuentes locales
  Como persona que diseña una interfaz
  Quiero probar una fuente de mi equipo con un texto editable
  Para revisar su aspecto antes de usarla

  Antecedentes:
    Dado que estoy en la herramienta "Probador de fuentes locales"

  Escenario: Previsualizar una fuente local
    Cuando selecciono un archivo WOFF2 válido
    Entonces el texto de muestra aparece con la fuente cargada

  Escenario: Rechazar un archivo de fuente inválido
    Cuando selecciono un archivo que no contiene una fuente válida
    Entonces veo un mensaje que indica que no se pudo cargar

  Escenario: Cambiar el texto de muestra
    Cuando edito el texto de muestra
    Entonces la previsualización se actualiza sin volver a elegir la fuente