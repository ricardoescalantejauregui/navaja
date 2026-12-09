# language: es
Característica: DIS-05 Paleta desde imagen
  Como persona que trabaja con diseño visual
  Quiero extraer colores dominantes de una imagen
  Para crear una paleta basada en su contenido

  Antecedentes:
    Dado que estoy en la herramienta "Paleta desde imagen"

  Escenario: Extraer colores dominantes de una imagen
    Cuando selecciono una imagen con colores distintos
    Entonces veo los colores HEX más frecuentes

  Escenario: Rechazar una imagen sin píxeles legibles
    Cuando proceso una imagen que no se puede decodificar
    Entonces veo un mensaje que indica que la imagen no es válida

  Escenario: Ignorar píxeles transparentes
    Cuando una imagen contiene píxeles completamente transparentes
    Entonces esos píxeles no forman parte de la paleta