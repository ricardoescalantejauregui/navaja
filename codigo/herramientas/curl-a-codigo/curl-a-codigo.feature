# language: es
Característica: DEV-11 cURL a código
  Como persona que integra servicios HTTP
  Quiero convertir un comando cURL a código
  Para reutilizar la petición sin transcribirla a mano

  Antecedentes:
    Dado que estoy en la herramienta "cURL a código"

  Escenario: Convertir una petición POST a fetch
    Dado que elegí "fetch de JavaScript"
    Cuando escribo un comando cURL con método POST, una cabecera y un cuerpo JSON
    Entonces veo código fetch con la misma URL
    Y conserva el método, la cabecera y el cuerpo

  Escenario: Convertir autenticación básica a Python
    Dado que elegí "requests de Python"
    Cuando escribo un comando cURL con "-u ana:secreto"
    Entonces veo una llamada requests con la autenticación de Ana

  Escenario: Rechazar una opción no admitida
    Cuando escribo un comando cURL con la opción "--form"
    Entonces veo el error "La opción --form todavía no está admitida."
    Y no se muestra ningún resultado

  Escenario: Convertir un comando multilínea a C#
    Dado que elegí "HttpClient de C#"
    Cuando escribo un comando cURL dividido con barras inversas y comillas
    Entonces veo una solicitud HttpClient equivalente
    Y las cadenas especiales permanecen escapadas