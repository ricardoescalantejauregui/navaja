# language: es
Característica: DIS-03 Generador de paletas
  Como persona que diseña interfaces o material gráfico
  Quiero generar una armonía de colores desde un color base
  Para crear combinaciones visuales coherentes

  Antecedentes:
    Dado que estoy en la herramienta "Generador de paletas"

  Escenario: Generar una paleta complementaria
    Cuando genero una paleta desde rojo con armonía complementaria
    Entonces la paleta incluye rojo y cian

  Escenario: Rechazar un color base inválido
    Cuando genero una paleta desde un color HEX inválido
    Entonces veo un mensaje que solicita un HEX válido

  Escenario: Generar una paleta monocromática
    Cuando genero una paleta monocromática desde un color base
    Entonces los colores mantienen el tono y varían en luminosidad