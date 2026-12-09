# language: es
Característica: DIS-21 Generador de patrones CSS
  Como persona que diseña una interfaz
  Quiero crear un patrón repetible con dos colores
  Para usarlo como fondo en CSS

  Antecedentes:
    Dado que estoy en la herramienta "Generador de patrones CSS"

  Escenario: Generar un patrón de cuadrícula
    Cuando elijo cuadrícula, colores y tamaño
    Entonces obtengo dos gradientes repetibles de CSS

  Escenario: Rechazar un color HEX inválido
    Cuando ingreso un color de acento inválido
    Entonces veo un mensaje que solicita un HEX válido

  Escenario: Generar un patrón de rayas
    Cuando elijo el patrón de rayas
    Entonces obtengo un repeating-linear-gradient