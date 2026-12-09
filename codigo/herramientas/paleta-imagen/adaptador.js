// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { extraerPaleta } from './logica.js';

async function extraerPaletaEnLienzo(archivo, cantidad) {
  const url = URL.createObjectURL(archivo);
  const imagen = new Image();
  try {
    await new Promise((resolver, rechazar) => {
      imagen.addEventListener('load', resolver, { once: true });
      imagen.addEventListener('error', rechazar, { once: true });
      imagen.src = url;
    });
    const escala = Math.min(1, 128 / imagen.naturalWidth, 128 / imagen.naturalHeight);
    const ancho = Math.max(1, Math.round(imagen.naturalWidth * escala));
    const alto = Math.max(1, Math.round(imagen.naturalHeight * escala));
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    if (!contexto) throw new ErrorHerramienta('PALETA_NO_DISPONIBLE');
    contexto.drawImage(imagen, 0, 0, ancho, alto);
    return extraerPaleta(contexto.getImageData(0, 0, ancho, alto).data, cantidad);
  } catch (fallo) {
    if (fallo instanceof ErrorHerramienta) throw fallo;
    throw new ErrorHerramienta('PALETA_IMAGEN_INVALIDA');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function extraerPaletaEnWorker(archivo, cantidad) {
  if (typeof Worker !== 'function') return extraerPaletaEnLienzo(archivo, cantidad);

  let trabajador;
  try {
    trabajador = new Worker(new URL('./paleta-imagen.worker.js', import.meta.url), { type: 'module' });
  } catch {
    return extraerPaletaEnLienzo(archivo, cantidad);
  }

  return new Promise((resolver, rechazar) => {
    const terminar = () => trabajador.terminate();
    trabajador.addEventListener('message', async ({ data }) => {
      if (data.ready) {
        if (!data.compatible) {
          terminar();
          try {
            resolver(await extraerPaletaEnLienzo(archivo, cantidad));
          } catch (fallo) {
            rechazar(fallo);
          }
          return;
        }
        try {
          trabajador.postMessage({ archivo, cantidad });
        } catch {
          terminar();
          rechazar(new ErrorHerramienta('PALETA_WORKER'));
        }
        return;
      }
      terminar();
      if (data.error) {
        rechazar(new ErrorHerramienta(data.error.codigo, data.error.datos));
        return;
      }
      resolver(data.colores);
    });
    trabajador.addEventListener('error', () => {
      terminar();
      rechazar(new ErrorHerramienta('PALETA_WORKER'));
    });
  });
}