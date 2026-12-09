# language: es
Característica: DEV-18 Generador QR
  Como persona que comparte información
  Quiero crear códigos QR para enlaces, redes y contactos
  Para que otras personas puedan abrirlos fácilmente

  Antecedentes:
    Dado que estoy en la herramienta "Generador QR"

  Escenario: Generar un código QR para una red WiFi
    Cuando ingreso una red WiFi protegida y genero el código
    Entonces el código contiene los datos de conexión escapados correctamente

  Escenario: Generar un código QR para una vCard
    Cuando ingreso el nombre y teléfono de un contacto
    Entonces el código contiene los datos de contacto en formato vCard 3.0

  Escenario: Rechazar una red protegida sin contraseña
    Cuando ingreso una red WPA sin contraseña
    Entonces veo un mensaje que solicita la contraseña WiFi

  Escenario: Escapar separadores en los datos WiFi
    Cuando el nombre de la red contiene punto y coma y coma
    Entonces los separadores se escapan en el contenido QR

  Escenario: Ajustar el tamaño del código QR
    Cuando elijo un tamaño de módulo mayor
    Entonces el lienzo y la exportación SVG usan ese tamaño