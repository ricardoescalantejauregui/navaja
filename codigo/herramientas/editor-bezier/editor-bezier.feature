# language: es
Característica: DIS-20 Editor cubic-bezier
  Como persona que diseña animaciones
  Quiero ajustar los puntos de control de una curva de transición
  Para obtener la función CSS que necesito

  Antecedentes:
    Dado que estoy en la herramienta "Editor cubic-bezier"

  Escenario: Generar la curva ease predeterminada
    Cuando uso los puntos 0.25, 0.1, 0.25 y 1
    Entonces obtengo cubic-bezier(0.25, 0.1, 0.25, 1)

  Escenario: Rechazar un punto X fuera del rango
    Cuando ingreso un punto X mayor que 1
    Entonces veo un mensaje que exige un valor entre 0 y 1

  Escenario: Dibujar una curva con sobreimpulso
    Cuando ingreso un punto Y mayor que 1
    Entonces la curva se dibuja dentro del rango visible