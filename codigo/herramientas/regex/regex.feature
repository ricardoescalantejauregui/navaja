# language: es
Característica: DEV-28 Probador de regex
  Como persona desarrolladora
  Quiero probar patrones y reemplazos con ejemplos de texto
  Para verificar una expresión regular antes de usarla

  Antecedentes:
    Dado que estoy en la herramienta "Probador de regex"

  Escenario: Mostrar coincidencias, grupos y reemplazo
    Cuando pruebo el patrón "(\w+)-(\d+)" con banderas "g"
    Entonces veo las coincidencias resaltadas, sus grupos y el texto reemplazado

  Escenario: Rechazar un patrón inválido
    Cuando pruebo el patrón "["
    Entonces veo un mensaje que indica que la expresión regular no es válida

  Escenario: Detener un patrón que excede 500 ms
    Cuando pruebo un patrón que tarda más de 500 ms
    Entonces el Worker se detiene y veo un mensaje de tiempo agotado

  Escenario: Encontrar coincidencias vacías sin bloquearse
    Cuando pruebo un patrón vacío con bandera global sobre "a"
    Entonces veo dos coincidencias vacías y el reemplazo termina