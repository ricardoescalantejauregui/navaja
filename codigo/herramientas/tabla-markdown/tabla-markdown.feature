# language: es
Característica: DEV-27 Generador de tablas Markdown
  Como persona que escribe documentación
  Quiero convertir datos tabulares en una tabla Markdown
  Para presentar filas y columnas de forma legible

  Antecedentes:
    Dado que estoy en la herramienta "Generador de tablas Markdown"

  Escenario: Convertir CSV con encabezados
    Cuando convierto un CSV con encabezados y filas
    Entonces obtengo una tabla Markdown con alineación por columna

  Escenario: Rechazar comillas CSV sin cerrar
    Cuando convierto un CSV con una celda entrecomillada incompleta
    Entonces veo un mensaje que indica que falta cerrar las comillas

  Escenario: Escapar barras verticales en las celdas
    Cuando una celda contiene el carácter barra vertical
    Entonces el carácter aparece escapado en la tabla Markdown

  Escenario: Convertir celdas separadas por tabuladores
    Cuando convierto filas con celdas separadas por tabuladores
    Entonces obtengo una tabla Markdown con los mismos valores