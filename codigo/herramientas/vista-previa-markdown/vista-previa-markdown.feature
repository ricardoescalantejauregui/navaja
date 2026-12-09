# language: es
Característica: DEV-34 Vista previa Markdown
  Como persona que escribe documentación
  Quiero previsualizar Markdown y revisar su HTML
  Para compartir contenido legible y seguro

  Antecedentes:
    Dado que estoy en la herramienta "Vista previa Markdown"

  Escenario: Previsualizar títulos, listas y enlaces
    Cuando ingreso Markdown con varios bloques admitidos
    Entonces veo su estructura formateada en la vista previa

  Escenario: Escapar HTML activo del usuario
    Cuando ingreso etiquetas script e img en Markdown
    Entonces el contenido aparece escapado y no se ejecuta

  Escenario: Mostrar el HTML generado
    Cuando elijo la salida HTML
    Entonces veo el marcado seguro para copiarlo