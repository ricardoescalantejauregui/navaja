# language: es
Característica: DEV-08 Fecha y Unix timestamp
  Como persona desarrolladora
  Quiero convertir entre fechas y timestamps Unix
  Para revisar valores de tiempo

  Antecedentes:
    Dado que estoy en la herramienta "Fecha y Unix timestamp"

  Escenario: Convertir un timestamp en segundos
    Cuando convierto el timestamp 1700000000
    Entonces veo su fecha ISO y el valor equivalente en milisegundos

  Escenario: Rechazar una fecha fuera de rango
    Cuando ingreso un timestamp fuera del rango de Date
    Entonces veo un mensaje de fecha inválida

  Escenario: Convertir el timestamp cero
    Cuando convierto el timestamp 0
    Entonces veo la fecha inicial de Unix