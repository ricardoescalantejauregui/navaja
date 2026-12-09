// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { extraerPaleta } from './logica.js';

self.addEventListener('message', async ({ data }) => {
  let imagen;
  try {
    if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function') {
      throw new ErrorHerramienta('PALETA_NO_DISPONIBLE');
    }
    imagen = await createImageBitmap(data.archivo);
    const escala = Math.min(1, 128 / imagen.width, 128 / imagen.height);
    const ancho = Math.max(1, Math.round(imagen.width * escala));
    const alto = Math.max(1, Math.round(imagen.height * escala));
    const lienzo = new OffscreenCanvas(ancho, alto);
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    if (!contexto) throw new ErrorHerramienta('PALETA_NO_DISPONIBLE');
    contexto.drawImage(imagen, 0, 0, ancho, alto);
    const pixeles = contexto.getImageData(0, 0, ancho, alto).data;
    self.postMessage({ colores: extraerPaleta(pixeles, data.cantidad) });
  } catch (fallo) {
    const error = fallo instanceof ErrorHerramienta
      ? { codigo: fallo.codigo, datos: fallo.datos }
      : { codigo: 'PALETA_IMAGEN_INVALIDA', datos: {} };
    self.postMessage({ error });
  } finally {
    imagen?.close();
  }
});

self.postMessage({ ready: true, compatible: typeof createImageBitmap === 'function' && typeof OffscreenCanvas === 'function' });