# language: es
Característica: DEV-19 Lector QR
  Como persona que recibe una imagen con un código QR
  Quiero leer su contenido en el navegador
  Para abrir o copiar la información

  Antecedentes:
    Dado que estoy en la herramienta "Lector QR"

  Escenario: Leer un código QR desde una imagen
    Cuando selecciono una imagen que contiene un código QR
    Entonces veo el texto codificado en el código

  Escenario: Informar si BarcodeDetector no está disponible
    Cuando selecciono una imagen y mi navegador no admite BarcodeDetector
    Entonces veo un mensaje de compatibilidad en español

  Escenario: Informar si la imagen no tiene un código QR
    Cuando selecciono una imagen sin códigos QR
    Entonces veo un mensaje que indica que no se encontró ningún código