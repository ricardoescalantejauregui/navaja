// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const PIXELES_MAXIMOS = 40_000_000;
const COMPATIBLE = typeof createImageBitmap === 'function'
  && typeof OffscreenCanvas === 'function'
  && typeof OffscreenCanvas.prototype.convertToBlob === 'function';

self.addEventListener('message', async ({ data }) => {
  let imagen;
  try {
    if (!COMPATIBLE) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    imagen = await createImageBitmap(data.archivo);
    if (imagen.width * imagen.height > PIXELES_MAXIMOS) throw new ErrorHerramienta('IMAGEN_DIMENSIONES_EXCESIVAS');
    const lienzo = new OffscreenCanvas(imagen.width, imagen.height);
    const contexto = lienzo.getContext('2d');
    if (!contexto) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    contexto.drawImage(imagen, 0, 0);
    const blob = await lienzo.convertToBlob({ type: data.opciones.mime, quality: data.opciones.calidad });
    if (blob.type !== data.opciones.mime) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    self.postMessage({ resultado: { blob, ancho: imagen.width, alto: imagen.height, extension: data.opciones.extension } });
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