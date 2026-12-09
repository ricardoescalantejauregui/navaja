# language: es
Característica: DEV-13 Base64 de imagen o archivo
  Como persona desarrolladora
  Quiero convertir entre un archivo y un Data URI Base64
  Para incluir o recuperar recursos locales

  Antecedentes:
    Dado que estoy en la herramienta "Base64 de imagen o archivo"

  Escenario: Codificar una imagen a Data URI
    Cuando cargo una imagen PNG para codificarla
    Entonces obtengo un Data URI con MIME image/png

  Escenario: Rechazar un Data URI inválido
    Cuando intento decodificar un texto que no es un Data URI
    Entonces veo un mensaje de Data URI inválido

  Escenario: Recuperar un SVG desde Data URI
    Cuando decodifico un Data URI SVG
    Entonces veo la vista previa y puedo descargar el archivo