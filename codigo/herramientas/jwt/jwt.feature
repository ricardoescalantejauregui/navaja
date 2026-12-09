# language: es
Característica: DEV-16 Decodificador JWT
  Como persona que revisa un token de autenticación
  Quiero ver su contenido, fechas y estado de firma
  Para inspeccionarlo sin enviar el token fuera de mi navegador

  Antecedentes:
    Dado que estoy en la herramienta "Decodificador JWT"

  Escenario: Decodificar un token válido
    Cuando pego un JWT válido
    Entonces veo la cabecera y la carga formateadas
    Y veo sus fechas legibles

  Escenario: Verificar una firma HS256 válida
    Dado que pego un JWT firmado con la clave "secreto"
    Cuando escribo "secreto" en el campo de clave
    Entonces veo "Firma válida"

  Escenario: Marcar una firma HS256 inválida
    Dado que pego un JWT firmado con la clave "secreto"
    Cuando escribo "incorrecta" en el campo de clave
    Entonces veo "Firma no válida"

  Escenario: Rechazar un algoritmo no admitido
    Dado que pego un JWT con algoritmo "RS256"
    Cuando escribo una clave de firma
    Entonces veo un mensaje que indica que solo se verifica HS256

  Escenario: No guardar el token ni la clave
    Dado que escribí un JWT y una clave
    Cuando recargo la página
    Entonces ambos campos aparecen vacíos