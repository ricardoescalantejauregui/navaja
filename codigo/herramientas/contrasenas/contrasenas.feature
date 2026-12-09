# language: es
Característica: DEV-23 Generador de contraseñas
  Como persona desarrolladora
  Quiero generar una contraseña segura y conocer su entropía
  Para proteger mis cuentas y aplicaciones

  Antecedentes:
    Dado que estoy en la herramienta "Generador de contraseñas"

  Escenario: Generar una contraseña con los tipos elegidos
    Dado que elegí minúsculas, mayúsculas, números y símbolos
    Cuando genero una contraseña de 16 caracteres
    Entonces veo una contraseña de 16 caracteres que incluye cada tipo elegido
    Y veo su entropía teórica en bits

  Escenario: Rechazar una longitud menor que el mínimo
    Cuando solicito una contraseña de 7 caracteres
    Entonces veo un mensaje que exige una longitud entre 8 y 128

  Escenario: Exigir al menos un tipo de carácter
    Dado que desmarqué todos los tipos de caracteres
    Cuando intento generar una contraseña
    Entonces veo un mensaje que pide seleccionar al menos un tipo

  Escenario: No guardar la contraseña generada
    Cuando genero una contraseña
    Entonces la contraseña no se guarda en el almacenamiento local