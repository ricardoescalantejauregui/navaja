# language: es
Característica: DIS-22 Convertidor de imágenes
  Como persona que prepara un recurso visual
  Quiero convertir una imagen a otro formato
  Para usarla en mi proyecto

  Antecedentes:
    Dado que estoy en la herramienta "Convertidor de imágenes"

  Escenario: Convertir una imagen PNG a WebP
    Cuando selecciono una imagen PNG y elijo WebP
    Entonces veo la vista previa y puedo descargar el resultado WebP

  Escenario: Rechazar un archivo que no es una imagen
    Cuando selecciono un archivo que no se puede decodificar como imagen
    Entonces veo un mensaje que indica que el archivo no es válido

  Escenario: Limitar imágenes de más de 40 megapíxeles
    Cuando proceso una imagen que excede el límite de píxeles
    Entonces veo un mensaje que indica que sus dimensiones son excesivas