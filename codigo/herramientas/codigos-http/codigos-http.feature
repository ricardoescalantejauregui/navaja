# language: es
Característica: DEV-38 Códigos HTTP
  Como persona desarrolladora
  Quiero buscar códigos de estado HTTP
  Para entender las respuestas de un servicio

  Antecedentes:
    Dado que estoy en la herramienta "Códigos HTTP"

  Escenario: Buscar un código HTTP por número
    Cuando busco el código 404
    Entonces veo su nombre y descripción en español

  Escenario: Rechazar una familia de códigos no admitida
    Cuando solicito una familia desconocida
    Entonces veo un mensaje que indica que la familia no está admitida

  Escenario: Filtrar códigos de error de servidor
    Cuando filtro la familia 5xx
    Entonces solo veo códigos de error de servidor

  Escenario: Mostrar cuando no hay coincidencias
    Cuando busco un texto que no coincide con ningún código
    Entonces veo un mensaje de resultados vacíos