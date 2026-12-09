# language: es
Característica: DIS-19 Generador de glassmorphism
  Como persona que diseña una interfaz
  Quiero generar un estilo de vidrio esmerilado configurable
  Para aplicarlo a un componente

  Antecedentes:
    Dado que estoy en la herramienta "Generador de glassmorphism"

  Escenario: Generar CSS de glassmorphism
    Cuando configuro color, opacidad y desenfoque
    Entonces obtengo background rgba y backdrop-filter

  Escenario: Rechazar un color HEX inválido
    Cuando ingreso un color no hexadecimal
    Entonces veo un mensaje que solicita un HEX válido

  Escenario: Generar un vidrio sin desenfoque
    Cuando configuro el desenfoque en cero
    Entonces la declaración conserva blur(0px)