# language: es
Característica: DIS-18 Border-radius y formas
  Como persona que diseña componentes visuales
  Quiero ajustar el radio de las esquinas o elegir una forma
  Para generar los estilos CSS correspondientes

  Antecedentes:
    Dado que estoy en la herramienta "Border-radius y formas"

  Escenario: Generar radios independientes
    Cuando configuro cuatro radios distintos
    Entonces obtengo una propiedad border-radius con cuatro valores

  Escenario: Rechazar un radio fuera de rango
    Cuando ingreso un radio negativo
    Entonces veo un mensaje que exige un valor entre 0 y 50 rem

  Escenario: Generar una forma circular
    Cuando elijo la forma círculo
    Entonces el CSS incluye aspect-ratio 1 y border-radius 50 por ciento