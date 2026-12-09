# language: es
Característica: DIS-08 Generador de degradados
  Como persona que diseña una interfaz
  Quiero generar CSS para un degradado
  Para aplicarlo a un elemento de mi proyecto

  Antecedentes:
    Dado que estoy en la herramienta "Generador de degradados"

  Escenario: Generar un degradado lineal
    Cuando elijo dos colores y una dirección lineal
    Entonces obtengo una declaración linear-gradient válida

  Escenario: Rechazar un color HEX inválido
    Cuando ingreso un color de inicio mal formado
    Entonces veo un mensaje que solicita colores HEX válidos

  Escenario: Generar un degradado radial
    Cuando elijo el tipo radial
    Entonces obtengo una declaración radial-gradient válida