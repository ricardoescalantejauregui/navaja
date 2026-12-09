# language: es
Característica: DEV-01 Formateador JSON
  Como persona desarrolladora
  Quiero validar, formatear, minificar y explorar JSON
  Para revisar datos estructurados

  Antecedentes:
    Dado que estoy en la herramienta "Formateador JSON"

  Escenario: Formatear JSON en dos espacios
    Cuando formateo un objeto JSON
    Entonces el resultado usa dos espacios de sangría

  Escenario: Indicar línea y columna de JSON inválido
    Cuando ingreso JSON con un error de sintaxis
    Entonces veo la línea y columna del error

  Escenario: Mostrar una vista de árbol plegable
    Cuando selecciono la vista de árbol para un JSON con objetos anidados
    Entonces puedo plegar y desplegar cada objeto o arreglo