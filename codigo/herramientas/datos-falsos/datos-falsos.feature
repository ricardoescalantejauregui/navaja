# language: es
Característica: DEV-25 Generador de datos falsos
  Como persona que prueba una aplicación
  Quiero generar registros ficticios con campos seleccionados
  Para poblar pruebas y demostraciones sin usar datos personales

  Antecedentes:
    Dado que estoy en la herramienta "Generador de datos falsos"

  Escenario: Generar registros ficticios en JSON
    Cuando solicito 3 registros con nombre y correo en JSON
    Entonces recibo 3 objetos con correos del dominio reservado ejemplo.test

  Escenario: Rechazar una cantidad fuera del límite
    Cuando solicito 101 registros
    Entonces veo un mensaje que exige una cantidad entre 1 y 100

  Escenario: Generar RFC y CURP ficticios con formato válido
    Cuando solicito registros con RFC y CURP
    Entonces los identificadores cumplen su formato estructural y se indican como ficticios