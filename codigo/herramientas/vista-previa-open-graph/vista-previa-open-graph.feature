# language: es
Característica: DIS-29 Vista previa Open Graph
  Como persona que publica una página web
  Quiero revisar cómo aparece su tarjeta social
  Para ajustar el título, la descripción y la imagen

  Antecedentes:
    Dado que estoy en la herramienta "Vista previa Open Graph"

  Escenario: Generar una tarjeta y sus meta tags
    Cuando ingreso título, descripción, sitio, URL e imagen
    Entonces veo la tarjeta y las etiquetas Open Graph y Twitter

  Escenario: Rechazar un título vacío
    Cuando dejo el título vacío
    Entonces veo un mensaje que solicita un título

  Escenario: No solicitar la imagen remota en la vista previa
    Cuando ingreso una URL de imagen externa
    Entonces la URL aparece como texto y no genera una petición de red