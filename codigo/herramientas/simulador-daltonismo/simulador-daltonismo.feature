# language: es
Característica: DIS-07 Simulador de daltonismo
  Como persona que diseña una interfaz
  Quiero comparar una imagen con distintas simulaciones de visión cromática
  Para revisar la accesibilidad de sus colores

  Antecedentes:
    Dado que estoy en la herramienta "Simulador de daltonismo"

  Escenario: Simular una imagen con protanopía
    Cuando cargo una imagen y elijo protanopía
    Entonces veo el original y la simulación lado a lado

  Escenario: Rechazar un archivo que no es una imagen
    Cuando selecciono un archivo PDF
    Entonces veo un mensaje que indica que el archivo no es compatible

  Escenario: Conservar la transparencia de la imagen
    Cuando simulo una imagen con píxeles transparentes
    Entonces el canal alfa se mantiene en el resultado