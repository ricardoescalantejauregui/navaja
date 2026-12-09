# language: es
Característica: DIS-10 Escala tipográfica
  Como persona que diseña una interfaz
  Quiero generar una escala tipográfica desde una base y un ratio
  Para mantener jerarquía y proporciones consistentes

  Antecedentes:
    Dado que estoy en la herramienta "Escala tipográfica"

  Escenario: Generar tamaños para títulos, cuerpo y pequeño
    Cuando genero la escala con base 16 y ratio 1.2
    Entonces recibo ocho custom properties en rem y px y puedo ver la vista previa

  Escenario: Rechazar una base fuera del rango
    Cuando ingreso una base de 33 píxeles
    Entonces veo un mensaje que exige una base entre 8 y 32

  Escenario: Incluir la base de ocho píxeles
    Cuando genero la escala con la base mínima
    Entonces el paso base equivale a 0.8 rem

  Escenario: Editar el texto de vista previa
    Cuando cambio el texto de muestra
    Entonces la vista previa muestra el texto nuevo en cada tamaño