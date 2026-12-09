# language: es
Característica: DEV-02 Formateador SQL
  Como persona desarrolladora
  Quiero dar formato a una consulta SQL
  Para leerla y revisarla con más facilidad

  Antecedentes:
    Dado que estoy en la herramienta "Formateador SQL"

  Escenario: Formatear cláusulas y condiciones
    Cuando formateo una consulta con SELECT, FROM y WHERE
    Entonces las palabras clave están en mayúsculas y las cláusulas en líneas separadas

  Escenario: Conservar literales entre comillas
    Cuando formateo una consulta con una cadena que contiene palabras clave
    Entonces la cadena conserva su contenido y sus espacios

  Escenario: Conservar comentarios SQL
    Cuando formateo una consulta con comentarios de línea y de bloque
    Entonces el contenido de los comentarios no cambia