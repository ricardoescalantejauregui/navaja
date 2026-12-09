// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { convertirDesdeRgb } from './logica.js';

export function convertirColorCss(texto, estilos = globalThis.CSS, crearLienzo = () => document.createElement('canvas')) {
  if (typeof estilos?.supports !== 'function') throw new ErrorHerramienta('COLOR_API_NO_DISPONIBLE');
  if (typeof texto !== 'string' || !estilos.supports('color', texto.trim())) {
    throw new ErrorHerramienta('COLOR_INVALIDO');
  }

  const lienzo = crearLienzo();
  lienzo.width = 1;
  lienzo.height = 1;
  const contexto = lienzo.getContext('2d', { willReadFrequently: true });
  if (!contexto) throw new ErrorHerramienta('COLOR_API_NO_DISPONIBLE');

  try {
    contexto.clearRect(0, 0, 1, 1);
    contexto.fillStyle = texto.trim();
    contexto.fillRect(0, 0, 1, 1);
    const [rojo, verde, azul, alfa] = contexto.getImageData(0, 0, 1, 1).data;
    return convertirDesdeRgb(rojo, verde, azul, alfa / 255);
  } catch (fallo) {
    if (fallo instanceof ErrorHerramienta) throw fallo;
    throw new ErrorHerramienta('COLOR_INVALIDO');
  }
}