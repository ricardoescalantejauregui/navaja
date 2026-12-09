# language: es
Característica: DEV-09 Expresiones cron
  Como persona desarrolladora
  Quiero entender una expresión cron y consultar sus próximas ejecuciones
  Para comprobar cuándo se ejecutará una tarea

  Antecedentes:
    Dado que estoy en la herramienta "Expresiones cron"

  Escenario: Explicar una expresión de días laborales
    Cuando analizo "0 9 * * 1-5"
    Entonces veo los campos en español y las siguientes cinco ejecuciones

  Escenario: Rechazar un campo fuera de rango
    Cuando analizo "60 * * * *"
    Entonces veo que el campo minuto no es válido

  Escenario: Interpretar día del mes o día de semana
    Cuando la expresión limita ambos campos de día
    Entonces basta con que coincida uno de ellos