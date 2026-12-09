# language: es
Característica: DEV-03 Formateador XML
  Como persona desarrolladora
  Quiero validar, indentar o minificar XML
  Para leer o compartir documentos XML

  Antecedentes:
    Dado que estoy en la herramienta "Formateador XML"

  Escenario: Formatear un documento anidado
    Cuando formateo un XML con elementos anidados y atributos
    Entonces veo los elementos indentados con dos espacios

  Escenario: Rechazar XML mal formado
    Cuando formateo un XML con etiquetas sin cerrar correctamente
    Entonces veo el error de DOMParser explicado en español

  Escenario: Conservar los espacios de contenido mixto
    Cuando minifico un XML con texto y elementos intercalados
    Entonces el contenido mixto conserva sus espacios significativos

  Escenario: Rechazar documentos con DOCTYPE
    Cuando proceso un XML que contiene una declaración DOCTYPE
    Entonces veo un mensaje que indica que ese tipo de declaración no se admite