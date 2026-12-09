# language: es
Característica: DEV-20 Hash y checksum
  Como persona desarrolladora
  Quiero calcular un hash de texto o archivo
  Para comparar su integridad con un valor conocido

  Antecedentes:
    Dado que estoy en la herramienta "Hash y checksum"

  Escenario: Calcular SHA-256 de abc
    Cuando calculo el hash SHA-256 de "abc"
    Entonces obtengo "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"

  Escenario: Calcular MD5 de abc
    Cuando calculo el hash MD5 de "abc"
    Entonces obtengo "900150983cd24fb0d6963f7d28e17f72"

  Escenario: Rechazar un algoritmo no admitido
    Cuando solicito el algoritmo "MD6"
    Entonces veo un mensaje que indica que el algoritmo no está admitido

  Escenario: Procesar un archivo grande en un Web Worker
    Dado que seleccioné un archivo mayor a 1 MiB
    Cuando calculo su hash
    Entonces el archivo se procesa en el Web Worker y veo el resultado hexadecimal