# language: es
Característica: DIS-25 Optimizador SVG
  Como persona que prepara un recurso vectorial
  Quiero minificar y limpiar un SVG
  Para reducirlo y retirar contenido activo o referencias externas

  Antecedentes:
    Dado que estoy en la herramienta "Optimizador SVG"

  Escenario: Eliminar scripts y atributos de evento
    Cuando optimizo un SVG con código activo
    Entonces el resultado no contiene scripts ni manejadores de eventos

  Escenario: Rechazar un SVG mal formado
    Cuando optimizo XML que no está bien formado
    Entonces veo un mensaje de SVG inválido en español

  Escenario: Conservar referencias internas
    Cuando optimizo un SVG con use href="#icono"
    Entonces la referencia interna se conserva y los enlaces externos se eliminan