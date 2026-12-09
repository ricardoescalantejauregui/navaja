# language: es
Característica: DIS-28 Imágenes placeholder
  Como persona que maqueta una interfaz
  Quiero generar una imagen temporal con dimensiones y texto
  Para probar el espacio reservado de una imagen

  Antecedentes:
    Dado que estoy en la herramienta "Imágenes placeholder"

  Escenario: Generar un SVG con dimensiones y texto por defecto
    Cuando genero un placeholder de 320 por 180 píxeles en SVG
    Entonces el texto por defecto muestra 320×180

  Escenario: Rechazar dimensiones que superan el límite de píxeles
    Cuando solicito una imagen de 4096 por 4096 píxeles
    Entonces veo un mensaje de dimensiones fuera de límite

  Escenario: Escapar texto del usuario en el SVG
    Cuando el texto contiene etiquetas y ampersands
    Entonces el SVG muestra el texto como contenido escapado

  Escenario: Generar una imagen PNG
    Cuando elijo el formato PNG
    Entonces puedo descargar una imagen con las dimensiones configuradas