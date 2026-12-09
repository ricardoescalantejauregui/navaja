# language: es
Característica: DIS-04 Escala de tonos
  Como persona que diseña una interfaz
  Quiero generar tonos claros y oscuros a partir de un color
  Para construir una escala visual coherente

  Antecedentes:
    Dado que estoy en la herramienta "Escala de tonos"

  Escenario: Generar nueve tonos desde oscuro hasta claro
    Cuando genero una escala desde un color HEX válido
    Entonces recibo nueve tonos ordenados por luminosidad

  Escenario: Rechazar un color HEX inválido
    Cuando ingreso un color HEX mal formado
    Entonces veo un mensaje que solicita un HEX válido

  Escenario: Incluir el color base en el centro
    Cuando genero una escala de tonos desde rojo
    Entonces el quinto tono es el color rojo original