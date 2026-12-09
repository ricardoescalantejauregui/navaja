# language: es
Característica: DEV-15 Entidades HTML
  Como persona que prepara contenido para una página web
  Quiero convertir texto y entidades HTML
  Para representar caracteres especiales sin alterar el contenido

  Antecedentes:
    Dado que estoy en la herramienta "Entidades HTML"

  Escenario: Codificar los caracteres especiales de HTML
    Dado que elegí "Codificar"
    Y elegí "Solo caracteres HTML"
    Cuando escribo un fragmento con etiquetas, ampersand y comillas
    Entonces los cinco caracteres especiales aparecen como entidades

  Escenario: Decodificar entidades con nombre y numéricas
    Dado que elegí "Decodificar"
    Cuando escribo entidades HTML con nombre, decimales y hexadecimales
    Entonces recupero el texto y sus caracteres Unicode

  Escenario: Rechazar una entidad desconocida
    Dado que elegí "Decodificar"
    Cuando escribo "&desconocida;"
    Entonces veo el error "La entidad &desconocida; no es una entidad HTML admitida."
    Y no se muestra ningún resultado

  Escenario: Codificar todo carácter no ASCII
    Dado que elegí "Codificar"
    Y elegí "También caracteres no ASCII"
    Cuando escribo texto con acentos y un emoji
    Entonces los caracteres no ASCII aparecen como referencias decimales
    Y al decodificar recupero el texto original