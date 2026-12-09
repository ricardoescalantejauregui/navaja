# language: es
Característica: DEV-26 Convertidor de JSON a tipos
  Como persona desarrolladora
  Quiero inferir tipos a partir de una muestra JSON
  Para crear modelos iniciales en mi lenguaje

  Antecedentes:
    Dado que estoy en la herramienta "Convertidor de JSON a tipos"

  Escenario: Generar tipos TypeScript desde objetos anidados
    Dado que el JSON contiene objetos y una lista de pedidos
    Cuando elijo TypeScript
    Entonces veo interfaces en PascalCase y propiedades opcionales inferidas

  Escenario: Rechazar JSON inválido
    Cuando escribo un JSON mal formado
    Entonces veo un mensaje que indica que el JSON no es válido

  Escenario: Inferir una lista de objetos con una propiedad opcional
    Dado que el JSON contiene objetos de una sola propiedad
    Cuando convierto la lista a tipos
    Entonces la propiedad ausente aparece como opcional en el modelo generado