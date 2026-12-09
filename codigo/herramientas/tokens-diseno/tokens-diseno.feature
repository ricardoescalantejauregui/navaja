# language: es
Característica: DIS-30 Tokens de diseño a CSS, SCSS y JavaScript
  Como persona que mantiene un sistema de diseño
  Quiero convertir tokens JSON en variables de código
  Para compartirlos entre mis estilos y aplicaciones

  Antecedentes:
    Dado que estoy en la herramienta "Tokens de diseño a CSS, SCSS y JavaScript"

  Escenario: Generar custom properties CSS desde JSON anidado
    Cuando convierto tokens de color y espaciado a CSS
    Entonces obtengo propiedades kebab-case en :root

  Escenario: Rechazar una colisión de nombres de tokens
    Cuando dos rutas JSON producen el mismo nombre CSS
    Entonces veo un mensaje de token duplicado

  Escenario: Escapar comillas en los valores JavaScript
    Cuando convierto un token de texto a JavaScript
    Entonces el valor queda escapado como una cadena segura