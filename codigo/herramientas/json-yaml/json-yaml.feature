# language: es
Característica: DEV-05 JSON ↔ YAML
  Como persona que desarrolla
  Quiero convertir datos entre JSON y YAML
  Para usar el formato que necesita cada herramienta sin exponer mis datos

  Antecedentes:
    Dado que estoy en la herramienta "JSON ↔ YAML"

  Escenario: Convertir JSON a YAML
    Dado que pego un JSON con mapas, listas, cadenas, números, booleanos y null
    Cuando elijo "JSON a YAML"
    Entonces veo los mismos datos expresados como YAML
    Y puedo descargar "resultado.yaml"

  Escenario: Convertir YAML a JSON
    Dado que pego un YAML válido con una lista anidada
    Cuando elijo "YAML a JSON"
    Entonces veo los mismos datos expresados como JSON con sangría de dos espacios
    Y puedo descargar "resultado.json"

  Escenario: JSON inválido
    Dado que pego un JSON con una coma final
    Cuando elijo "JSON a YAML"
    Entonces veo el error "El JSON no es válido" junto a la entrada
    Y no se muestra ningún resultado

  Escenario: YAML mal formado
    Dado que pego un YAML con sangría inesperada en la línea 3
    Cuando elijo "YAML a JSON"
    Entonces veo el error "El YAML no es válido en la línea 3" junto a la entrada
    Y no se muestra ningún resultado

  Escenario: Conservar cadenas ambiguas y colecciones vacías
    Dado que el JSON contiene las cadenas "true", "42" y "null", además de un mapa y una lista vacíos
    Cuando lo convierto a YAML y de vuelta a JSON
    Entonces las cadenas conservan su tipo
    Y las colecciones siguen vacías