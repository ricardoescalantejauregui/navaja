# language: es
Característica: DEV-21 Generador HMAC
  Como persona desarrolladora
  Quiero calcular una firma HMAC para un mensaje y una clave
  Para verificar su integridad y autenticidad

  Antecedentes:
    Dado que estoy en la herramienta "Generador HMAC"

  Escenario: Calcular HMAC-SHA-256 según RFC 4231
    Cuando firmo "Hi There" con una clave de veinte bytes 0x0b
    Entonces obtengo la firma hexadecimal del vector RFC 4231

  Escenario: Rechazar una clave vacía
    Cuando intento firmar un mensaje sin clave
    Entonces veo un mensaje que solicita una clave

  Escenario: Calcular HMAC con una clave mayor que el bloque
    Cuando firmo un mensaje con una clave de más de 64 bytes
    Entonces la firma coincide con el vector RFC 4231