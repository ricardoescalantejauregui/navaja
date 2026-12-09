# language: es
Característica: DIS-24 Redimensionar y recortar imágenes
  Como persona que prepara un recurso visual
  Quiero ajustar las dimensiones o la proporción de una imagen
  Para adaptarla a un componente o espacio

  Antecedentes:
    Dado que estoy en la herramienta "Redimensionar y recortar imágenes"

  Escenario: Redimensionar una imagen
    Cuando establezco un ancho de 200 y un alto de 100
    Entonces obtengo una imagen de 200 por 100 píxeles

  Escenario: Rechazar dimensiones de destino inválidas
    Cuando ingreso un ancho de cero
    Entonces veo un mensaje que exige dimensiones positivas

  Escenario: Recortar al centro para cambiar la proporción
    Cuando recorto una imagen ancha en formato cuadrado
    Entonces el recorte conserva la parte central de la imagen