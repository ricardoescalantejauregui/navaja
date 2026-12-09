# language: es
Característica: DEV-07 Bases numéricas
  Como persona que desarrolla
  Quiero convertir enteros entre bases numéricas
  Para usar su representación binaria, octal, decimal o hexadecimal sin perder precisión

  Antecedentes:
    Dado que estoy en la herramienta "Bases numéricas"

  Escenario: Convertir un número decimal
    Dado que elijo la base decimal
    Cuando escribo "42"
    Entonces veo "101010" en binario
    Y veo "52" en octal
    Y veo "2A" en hexadecimal

  Escenario: Convertir un entero mayor que el rango seguro
    Dado que elijo la base decimal
    Cuando escribo "9007199254740993"
    Entonces la salida decimal conserva "9007199254740993"
    Y las otras bases se calculan sin pérdida de precisión

  Escenario: Rechazar un dígito inválido
    Dado que elijo la base binaria
    Cuando escribo "10201"
    Entonces veo el error "El carácter «2» no es válido en base 2"
    Y no se muestra ningún resultado

  Escenario: Convertir un número negativo
    Dado que elijo la base hexadecimal
    Cuando escribo "-FF"
    Entonces veo "-255" en decimal
    Y todas las representaciones conservan el signo negativo