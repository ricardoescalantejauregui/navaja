# language: es
Característica: DEV-06 JSON ↔ CSV
  Como persona que intercambia datos tabulares
  Quiero convertir entre arreglos JSON y CSV
  Para usar los datos en herramientas compatibles con hojas de cálculo

  Antecedentes:
    Dado que estoy en la herramienta "JSON ↔ CSV"

  Escenario: Convertir JSON a CSV con comas y comillas
    Cuando convierto un arreglo JSON con texto entrecomillado a CSV
    Entonces las comas y comillas se escapan correctamente

  Escenario: Rechazar una fila con columnas incompletas
    Cuando convierto un CSV con una cantidad de columnas distinta al encabezado
    Entonces veo un mensaje que indica que las columnas no coinciden

  Escenario: Convertir CSV con salto de línea dentro de una celda
    Cuando convierto un CSV con un campo multilínea entrecomillado
    Entonces el salto de línea se conserva en el valor JSON

  Escenario: Convertir CSV separado por punto y coma
    Cuando elijo punto y coma como separador
    Entonces el CSV se convierte usando ese separador

  Escenario: Convertir CSV a JSON
    Cuando convierto un CSV con encabezados a JSON
    Entonces cada fila se convierte en un objeto JSON