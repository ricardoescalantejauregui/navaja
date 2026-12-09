# language: es
Característica: DEV-37 Calculadora de subredes IPv4
  Como persona que configura una red
  Quiero calcular el rango de una subred IPv4
  Para identificar sus direcciones y máscara

  Antecedentes:
    Dado que estoy en la herramienta "Calculadora de subredes IPv4"

  Escenario: Calcular una subred /24
    Cuando calculo la subred "192.168.1.10/24"
    Entonces veo la red 192.168.1.0 y el broadcast 192.168.1.255

  Escenario: Rechazar una dirección IPv4 inválida
    Cuando calculo la subred "192.168.1.300/24"
    Entonces veo un mensaje que indica que la dirección IPv4 no es válida

  Escenario: Calcular un enlace punto a punto /31
    Cuando calculo la subred "192.0.2.0/31"
    Entonces las dos direcciones se cuentan como utilizables