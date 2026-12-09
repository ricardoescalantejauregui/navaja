# language: es
Característica: DIS-17 Generador de sombras
  Como persona que diseña una interfaz
  Quiero ajustar los parámetros de una sombra
  Para generar la declaración CSS que necesito

  Antecedentes:
    Dado que estoy en la herramienta "Generador de sombras"

  Escenario: Generar una sombra exterior con opacidad
    Cuando configuro una sombra negra con 20 por ciento de opacidad
    Entonces obtengo una declaración box-shadow con rgba()

  Escenario: Rechazar un color HEX inválido
    Cuando ingreso un color de sombra mal formado
    Entonces veo un mensaje que solicita un HEX válido

  Escenario: Generar una sombra interior
    Cuando activo la opción inset
    Entonces la declaración CSS incluye inset