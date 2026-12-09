# language: es
Característica: DIS-26 SVG a componente
  Como persona que usa un SVG en una interfaz
  Quiero convertirlo a un componente o data URI
  Para integrarlo en mi proyecto

  Antecedentes:
    Dado que estoy en la herramienta "SVG a componente"

  Escenario: Generar JSX con atributos camelCase
    Cuando convierto un SVG con stroke-width a JSX
    Entonces el atributo se transforma en strokeWidth

  Escenario: Rechazar un SVG mal formado
    Cuando convierto una etiqueta SVG sin cerrar
    Entonces veo un mensaje de SVG inválido

  Escenario: Generar una URI de datos para CSS
    Cuando convierto un SVG a data URI
    Entonces obtengo una cadena data:image/svg+xml codificada