// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { calcularRectanguloRecorte } from './logica.js';

const COMPATIBLE = typeof createImageBitmap === 'function' && typeof OffscreenCanvas === 'function';
const MAXIMOS_PIXELES_ORIGEN = 40_000_000;

self.addEventListener('message', async ({ data }) => {
  let imagen;
  try {
    if (!COMPATIBLE) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    imagen = await createImageBitmap(data.archivo);
    if (imagen.width * imagen.height > MAXIMOS_PIXELES_ORIGEN) throw new ErrorHerramienta('IMAGEN_DIMENSIONES_EXCESIVAS');
    const lienzo = new OffscreenCanvas(data.ancho, data.alto);
    const contexto = lienzo.getContext('2d');
    if (!contexto) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    if (data.modo === 'recortar') {
      const rectangulo = calcularRectanguloRecorte(imagen.width, imagen.height, data.ancho, data.alto);
      contexto.drawImage(imagen, rectangulo.x, rectangulo.y, rectangulo.ancho, rectangulo.alto, 0, 0, data.ancho, data.alto);
    } else {
      contexto.drawImage(imagen, 0, 0, data.ancho, data.alto);
    }
    const blob = await lienzo.convertToBlob({ type: 'image/png' });
    self.postMessage({ resultado: { blob, ancho: data.ancho, alto: data.alto, extension: 'png' } });
  } catch (fallo) {
    const error = fallo instanceof ErrorHerramienta
      ? { codigo: fallo.codigo, datos: fallo.datos }
      : { codigo: 'IMAGEN_ARCHIVO_INVALIDO', datos: {} };
    self.postMessage({ error });
  } finally {
    imagen?.close();
  }
});

self.postMessage({ ready: true, compatible: COMPATIBLE });