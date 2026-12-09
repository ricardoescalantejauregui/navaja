# language: es
Característica: DIS-23 Compresor de imágenes
  Como persona que prepara imágenes para una interfaz
  Quiero reducir el tamaño de un archivo visual
  Para mejorar su carga y uso

  Antecedentes:
    Dado que estoy en la herramienta "Compresor de imágenes"

  Escenario: Comprimir una imagen a WebP
    Cuando comprimo una imagen PNG a WebP
    Entonces veo el tamaño original y el comprimido y puedo descargarlo

  Escenario: Rechazar un archivo que no es una imagen
    Cuando intento comprimir un archivo ilegible
    Entonces veo un mensaje que indica que la imagen no es válida

  Escenario: Informar si el archivo comprimido aumenta de tamaño
    Cuando la salida comprimida supera el tamaño original
    Entonces veo un porcentaje de reducción negativo