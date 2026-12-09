# language: es
Característica: DEV-35 Probador JSONPath
  Como persona desarrolladora
  Quiero consultar valores dentro de un documento JSON
  Para encontrar datos anidados sin recorrerlos manualmente

  Antecedentes:
    Dado que estoy en la herramienta "Probador JSONPath"

  Escenario: Consultar una propiedad dentro de un arreglo
    Cuando consulto "$.items[*].id"
    Entonces veo los valores y sus rutas JSONPath

  Escenario: Rechazar una expresión JSONPath inválida
    Cuando consulto con una expresión mal formada
    Entonces veo un mensaje que indica que la expresión no es válida

  Escenario: Filtrar objetos por una propiedad
    Cuando consulto "$.items[?(@.activo == true)].nombre"
    Entonces solo veo los nombres de los elementos activos