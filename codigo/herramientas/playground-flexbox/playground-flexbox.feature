# language: es
Característica: DIS-14 Playground Flexbox
  Como persona que diseña una interfaz
  Quiero probar las propiedades principales de Flexbox
  Para comprender cómo se distribuyen los elementos

  Antecedentes:
    Dado que estoy en la herramienta "Playground Flexbox"

  Escenario: Actualizar el preview y el CSS
    Cuando cambio dirección, justificación y alineación
    Entonces el preview y el CSS reflejan las opciones elegidas

  Escenario: Rechazar una separación fuera del rango
    Cuando ingreso una separación no admitida
    Entonces veo un mensaje de configuración no válida

  Escenario: Mostrar elementos con envoltura
    Cuando activo flex-wrap y elijo ocho elementos
    Entonces el preview contiene ocho elementos y permite varias líneas