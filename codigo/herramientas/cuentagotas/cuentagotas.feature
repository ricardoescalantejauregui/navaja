# language: es
Característica: DIS-06 Cuentagotas de pantalla
  Como persona que diseña una interfaz
  Quiero seleccionar un color visible en la pantalla
  Para reutilizarlo en mis estilos

  Antecedentes:
    Dado que estoy en la herramienta "Cuentagotas de pantalla"

  Escenario: Recoger un color de pantalla
    Cuando activo el cuentagotas y elijo un color
    Entonces veo su valor HEX en mayúsculas

  Escenario: Informar si EyeDropper no está disponible
    Cuando activo el cuentagotas en un navegador sin la API
    Entonces veo un mensaje de compatibilidad

  Escenario: Cancelar la selección de color
    Cuando cancelo el selector nativo de color
    Entonces veo un aviso de cancelación sin cambiar el resultado