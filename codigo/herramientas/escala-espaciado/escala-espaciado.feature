# language: es
Característica: DIS-16 Escala de espaciado
  Como persona que diseña un sistema de interfaz
  Quiero generar una escala de espacios desde una unidad base
  Para mantener consistencia en márgenes y separaciones

  Antecedentes:
    Dado que estoy en la herramienta "Escala de espaciado"

  Escenario: Generar tokens desde una base de 4 píxeles
    Cuando genero una escala de espaciado con base 4
    Entonces recibo nueve tokens en rem y píxeles

  Escenario: Rechazar una base fuera del rango
    Cuando ingreso una base de 0 píxeles
    Entonces veo un mensaje que exige una base entre 1 y 32

  Escenario: Conservar la unidad base en el paso de referencia
    Cuando genero una escala con base 8
    Entonces el token base equivale a 0.8 rem