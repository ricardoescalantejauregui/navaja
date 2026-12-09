// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { crearPaqueteFavicon } from './logica.js';

const TAMANOS = [16, 32, 48, 180, 192, 512];
const PIXELES_MAXIMOS = 40_000_000;
const COMPATIBLE = typeof createImageBitmap === 'function'
  && typeof OffscreenCanvas === 'function'
  && typeof OffscreenCanvas.prototype.convertToBlob === 'function';

self.addEventListener('message', async ({ data }) => {
  let imagen;
  try {
    if (!COMPATIBLE) throw new ErrorHerramienta('FAVICON_API_NO_DISPONIBLE');
    imagen = await createImageBitmap(data.archivo);
    if (imagen.width !== imagen.height) throw new ErrorHerramienta('FAVICON_IMAGEN_CUADRADA');
    if (imagen.width * imagen.height > PIXELES_MAXIMOS) throw new ErrorHerramienta('FAVICON_IMAGEN_DIMENSIONES');

    const iconos = {};
    for (const tamano of TAMANOS) {
      const lienzo = new OffscreenCanvas(tamano, tamano);
      const contexto = lienzo.getContext('2d');
      if (!contexto) throw new ErrorHerramienta('FAVICON_API_NO_DISPONIBLE');
      contexto.clearRect(0, 0, tamano, tamano);
      contexto.drawImage(imagen, 0, 0, tamano, tamano);
      const png = await lienzo.convertToBlob({ type: 'image/png' });
      iconos[tamano] = new Uint8Array(await png.arrayBuffer());
    }
    self.postMessage({ resultado: { paquete: crearPaqueteFavicon(iconos, data.nombre), icono: iconos[192] } });
  } catch (fallo) {
    const error = fallo instanceof ErrorHerramienta
      ? { codigo: fallo.codigo, datos: fallo.datos }
      : { codigo: 'FAVICON_IMAGEN_INVALIDA', datos: {} };
    self.postMessage({ error });
  } finally {
    imagen?.close();
  }
});

self.postMessage({ ready: true, compatible: COMPATIBLE });