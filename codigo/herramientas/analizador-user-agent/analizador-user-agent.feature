# language: es
Característica: DEV-36 Analizador de User-Agent
  Como persona desarrolladora
  Quiero conocer qué navegador y dispositivo envía una cadena User-Agent
  Para depurar diferencias de compatibilidad

  Antecedentes:
    Dado que estoy en la herramienta "Analizador de User-Agent"

  Escenario: Reconocer Chrome en Windows de escritorio
    Cuando analizo un User-Agent de Chrome en Windows
    Entonces veo navegador, versión, sistema y dispositivo

  Escenario: Reconocer Safari en iPhone
    Cuando analizo un User-Agent móvil de Safari
    Entonces el sistema aparece como iOS y el dispositivo como móvil

  Escenario: Analizar una cadena desconocida
    Cuando analizo un User-Agent que no corresponde a un navegador reconocido
    Entonces veo valores desconocidos sin que la herramienta falle

  Escenario: Analizar el User-Agent propio del navegador
    Cuando abro la herramienta sin cambiar la entrada
    Entonces veo los datos del navegador actual