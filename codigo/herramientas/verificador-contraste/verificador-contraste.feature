# language: es
Característica: DIS-02 Verificador de contraste
  Como persona que diseña una interfaz accesible
  Quiero medir el contraste entre texto y fondo
  Para comprobar los criterios WCAG

  Antecedentes:
    Dado que estoy en la herramienta "Verificador de contraste"

  Escenario: Comprobar contraste alto entre negro y blanco
    Cuando comparo el texto negro con un fondo blanco
    Entonces veo una relación de 21 a 1 y el cumplimiento AA y AAA

  Escenario: Rechazar un color hexadecimal inválido
    Cuando ingreso un color de texto que no es hexadecimal válido
    Entonces veo un mensaje que identifica el campo inválido

  Escenario: Evaluar texto grande con contraste menor a 4.5
    Cuando comparo gris medio con blanco
    Entonces el texto grande cumple AA y el texto normal no

  Escenario: Comprobar contraste alto entre negro y blanco
    Cuando comparo el color negro con el color blanco
    Entonces la relación de contraste es 21 a 1