# language: es
Característica: DIS-27 Generador de favicons
  Como persona que publica un sitio web
  Quiero crear los iconos y metadatos de mi sitio
  Para instalarlos en navegadores y dispositivos

  Antecedentes:
    Dado que estoy en la herramienta "Generador de favicons"

  Escenario: Generar el paquete de favicons
    Cuando selecciono una imagen cuadrada y escribo el nombre del sitio
    Entonces obtengo ICO, PNG, manifest, etiquetas HTML y un ZIP

  Escenario: Rechazar una imagen no cuadrada
    Cuando selecciono una imagen con ancho distinto al alto
    Entonces veo un mensaje que solicita una imagen cuadrada

  Escenario: Incluir los tamaños requeridos en el ICO
    Cuando genero favicons para tamaños de navegador y dispositivos
    Entonces el archivo ICO incluye 16, 32 y 48 píxeles