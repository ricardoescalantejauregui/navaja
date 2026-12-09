# language: es
Característica: DIS-13 Generador de grid CSS
  Como persona que diseña una interfaz
  Quiero generar una cuadrícula CSS con medidas configurables
  Para organizar elementos de una página

  Antecedentes:
    Dado que estoy en la herramienta "Generador de grid CSS"

  Escenario: Generar CSS Grid de tres columnas
    Cuando configuro tres columnas, dos filas y una separación de 1.5 rem
    Entonces obtengo las reglas CSS Grid correspondientes

  Escenario: Rechazar una cantidad de columnas fuera de rango
    Cuando configuro cero columnas
    Entonces veo un mensaje que exige entre 1 y 12 columnas

  Escenario: Generar una cuadrícula de una sola celda
    Cuando configuro una columna y una fila
    Entonces la regla contiene una celda