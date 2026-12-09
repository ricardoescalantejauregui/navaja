# language: es
Característica: DEV-10 Unidades CSS
  Como persona que desarrolla interfaces
  Quiero convertir medidas entre unidades CSS
  Para comparar sus equivalencias con un contexto conocido

  Antecedentes:
    Dado que estoy en la herramienta "Unidades CSS"

  Escenario: Convertir píxeles con una base de diez
    Dado que el tamaño base es "10"
    Y el viewport mide "1000" por "800"
    Cuando escribo "16" y elijo "px"
    Entonces veo "16px"
    Y veo "1.6rem"
    Y veo "1.6em"
    Y veo "160%"

  Escenario: Convertir una unidad relativa al viewport
    Dado que el tamaño base es "16"
    Y el viewport mide "1200" por "800"
    Cuando escribo "25" y elijo "vw"
    Entonces veo "300px"
    Y veo "37.5vh"

  Escenario: Rechazar un tamaño base inválido
    Dado que el tamaño base es "0"
    Cuando escribo "16" y elijo "px"
    Entonces veo el error "El tamaño base debe ser mayor que cero."
    Y no se muestra ningún resultado

  Escenario: Convertir un valor negativo con decimales
    Dado que el tamaño base es "16"
    Y el viewport mide "1440" por "900"
    Cuando escribo "-1.25" y elijo "rem"
    Entonces veo "-20px"
    Y las equivalencias no contienen ruido de punto flotante