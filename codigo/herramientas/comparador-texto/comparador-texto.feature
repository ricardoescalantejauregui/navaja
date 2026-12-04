# language: es
Característica: DEV-29 Comparador de archivos
  Como persona que desarrolla o diseña
  Quiero comparar dos versiones de un archivo
  Para ver qué se agregó, qué se eliminó y qué cambió

  Antecedentes:
    Dado que estoy en la herramienta "Comparador de archivos"

  Escenario: Comparar las versiones de ejemplo
    Cuando pulso "Cargar ejemplo"
    Entonces veo el resumen "1 agregada", "0 eliminadas" y "4 modificadas"
    Y la línea "sinConexion: true," aparece como agregada
    Y en la línea modificada de la versión se resalta "1.1.0"

  Escenario: Comparar dos archivos de texto
    Cuando abro "v1.txt" como versión original
    Y abro "v2.txt" como versión nueva
    Entonces veo el nombre de cada archivo junto a su versión
    Y veo las diferencias entre ambos

  Escenario: Versiones idénticas
    Cuando escribo el mismo texto en las dos versiones
    Entonces veo el mensaje "No hay diferencias: las dos versiones son idénticas."

  Escenario: Ignorar diferencias de espacios
    Dado que la versión original contiene "a  =  1"
    Y la versión nueva contiene "a = 1"
    Cuando elijo "Ignorar" en "Espacios"
    Entonces veo el mensaje "No hay diferencias: las dos versiones son idénticas."

  Escenario: Cambiar a la vista unificada y descargar el diff
    Dado que cargué las versiones de ejemplo
    Cuando elijo "Unificada" en "Vista"
    Y pulso "Descargar .diff"
    Entonces se descarga "comparacion.diff"

  Escenario: Intercambiar las versiones
    Dado que cargué las versiones de ejemplo
    Cuando pulso "Intercambiar versiones"
    Entonces veo el resumen "0 agregadas", "1 eliminada" y "4 modificadas"

  Escenario: Archivo binario
    Cuando abro un archivo binario como versión original
    Entonces veo el error "El archivo parece binario. Solo se pueden comparar archivos de texto." junto a esa versión

  Escenario: Archivos grandes
    Cuando comparo dos versiones de 6.000 líneas que difieren en una línea
    Entonces veo el resumen "0 agregadas", "0 eliminadas" y "1 modificada"
    Y la interfaz sigue respondiendo mientras se comparan
