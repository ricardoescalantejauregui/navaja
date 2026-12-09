// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { calcularRectanguloRecorte, validarDimensionesDestino } from './logica.js';

const MAXIMO_TAMANO = 10 * 1024 * 1024;
const MAXIMOS_PIXELES_ORIGEN = 40_000_000;
const MODOS_ADMITIDOS = new Set(['redimensionar', 'recortar']);

async function decodificarImagen(archivo) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(archivo);
      return { imagen: bitmap, ancho: bitmap.width, alto: bitmap.height, liberar: () => bitmap.close() };
    } catch {
      throw new ErrorHerramienta('IMAGEN_ARCHIVO_INVALIDO');
    }
  }

  const url = URL.createObjectURL(archivo);
  const imagen = new Image();
  try {
    await new Promise((resolver, rechazar) => {
      imagen.addEventListener('load', resolver, { once: true });
      imagen.addEventListener('error', rechazar, { once: true });
      imagen.src = url;
    });
    return { imagen, ancho: imagen.naturalWidth, alto: imagen.naturalHeight, liberar: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    throw new ErrorHerramienta('IMAGEN_ARCHIVO_INVALIDO');
  }
}

async function procesarEnDocumento(archivo, modo, ancho, alto) {
  const fuente = await decodificarImagen(archivo);
  try {
    if (fuente.ancho * fuente.alto > MAXIMOS_PIXELES_ORIGEN) throw new ErrorHerramienta('IMAGEN_DIMENSIONES_EXCESIVAS');
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const contexto = lienzo.getContext('2d');
    if (!contexto) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    if (modo === 'recortar') {
      const rectangulo = calcularRectanguloRecorte(fuente.ancho, fuente.alto, ancho, alto);
      contexto.drawImage(fuente.imagen, rectangulo.x, rectangulo.y, rectangulo.ancho, rectangulo.alto, 0, 0, ancho, alto);
    } else {
      contexto.drawImage(fuente.imagen, 0, 0, ancho, alto);
    }
    const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    if (!blob) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    return { blob, ancho, alto, extension: 'png' };
  } finally {
    fuente.liberar();
  }
}

export async function redimensionarImagenEnWorker(archivo, modo, ancho, alto) {
  if (!MODOS_ADMITIDOS.has(modo)) throw new ErrorHerramienta('IMAGEN_MODO', { modo });
  validarDimensionesDestino(ancho, alto);
  if (!archivo || archivo.size > MAXIMO_TAMANO) throw new ErrorHerramienta('IMAGEN_ARCHIVO_INVALIDO');
  if (typeof Worker !== 'function') return procesarEnDocumento(archivo, modo, ancho, alto);

  let trabajador;
  try {
    trabajador = new Worker(new URL('./redimensionar-imagen.worker.js', import.meta.url), { type: 'module' });
  } catch {
    return procesarEnDocumento(archivo, modo, ancho, alto);
  }

  return new Promise((resolver, rechazar) => {
    const terminar = () => trabajador.terminate();
    trabajador.addEventListener('message', async ({ data }) => {
      if (data.ready) {
        if (!data.compatible) {
          terminar();
          try {
            resolver(await procesarEnDocumento(archivo, modo, ancho, alto));
          } catch (fallo) {
            rechazar(fallo);
          }
          return;
        }
        try {
          trabajador.postMessage({ archivo, modo, ancho, alto });
        } catch {
          terminar();
          rechazar(new ErrorHerramienta('IMAGEN_WORKER'));
        }
        return;
      }
      terminar();
      if (data.error) {
        rechazar(new ErrorHerramienta(data.error.codigo, data.error.datos));
        return;
      }
      resolver(data.resultado);
    });
    trabajador.addEventListener('error', () => {
      terminar();
      rechazar(new ErrorHerramienta('IMAGEN_WORKER'));
    });
  });
}