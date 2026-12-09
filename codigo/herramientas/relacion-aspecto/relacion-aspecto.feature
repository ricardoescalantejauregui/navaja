# language: es
Característica: DIS-15 Calculadora de relación de aspecto
  Como persona que diseña una interfaz o un asset
  Quiero calcular la proporción entre ancho y alto
  Para mantenerla al cambiar de tamaño

  Antecedentes:
    Dado que estoy en la herramienta "Calculadora de relación de aspecto"

  Escenario: Calcular una relación 16:9
    Cuando ingreso un ancho de 1920 y un alto de 1080
    Entonces obtengo la proporción 16:9 y su factor decimal

  Escenario: Rechazar una dimensión igual a cero
    Cuando ingreso un ancho de cero
    Entonces veo un mensaje que exige dimensiones positivas

  Escenario: Calcular una relación cuadrada
    Cuando ingreso un ancho y alto de 1
    Entonces obtengo la proporción 1:1