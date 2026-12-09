# language: es
Característica: DEV-32 Utilidades de texto
  Como persona que trabaja con texto
  Quiero contar, ordenar, limpiar y transformar cadenas
  Para preparar contenido y nombres de identificadores

  Antecedentes:
    Dado que estoy en la herramienta "Utilidades de texto"

  Escenario: Contar grafemas, palabras y líneas
    Cuando analizo un texto con acentos, emoji y saltos de línea
    Entonces cada grafema se cuenta como un carácter
    Y veo los conteos de palabras y líneas

  Escenario: Rechazar una acción no admitida
    Cuando solicito una acción desconocida
    Entonces veo un mensaje que indica que la acción no está admitida

  Escenario: Contar una entrada vacía
    Cuando analizo un texto vacío
    Entonces los conteos de caracteres, palabras y líneas son cero