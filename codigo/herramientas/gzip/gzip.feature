# language: es
Característica: DEV-17 Compresión GZip
  Como persona desarrolladora
  Quiero comprimir o descomprimir texto con GZip
  Para reducir datos o inspeccionar un payload

  Antecedentes:
    Dado que estoy en la herramienta "Compresión GZip"

  Escenario: Comprimir texto y mostrar el tamaño
    Cuando comprimo texto repetido
    Entonces veo el resultado Base64 y el tamaño antes y después

  Escenario: Rechazar datos que no son GZip
    Cuando intento descomprimir Base64 que no contiene GZip
    Entonces veo un mensaje de GZip inválido

  Escenario: Descomprimir texto Unicode
    Cuando descomprimo un GZip que contiene acentos y emojis
    Entonces recupero exactamente el texto original