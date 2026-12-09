# language: es
Característica: DEV-30 Comparador de listas
  Como persona que organiza datos
  Quiero comparar dos listas de valores
  Para identificar elementos comunes, exclusivos y duplicados

  Antecedentes:
    Dado que estoy en la herramienta "Comparador de listas"

  Escenario: Obtener la unión de dos listas sin duplicados
    Cuando comparo dos listas con la operación unión
    Entonces veo los valores de ambas listas en orden de primera aparición

  Escenario: Rechazar una operación desconocida
    Cuando solicito una operación no admitida
    Entonces veo un mensaje que indica que la operación no está admitida

  Escenario: Ignorar mayúsculas y espacios al comparar
    Cuando comparo valores con distinto uso de mayúsculas y espacios
    Entonces los valores equivalentes aparecen como una sola coincidencia