// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { validarOpcionesImagen } from './logica.js';

const TAMANO_MAXIMO = 10 * 1024 * 1024;
const PIXELES_MAXIMOS = 40_000_000;
const TIEMPO_MAXIMO = 20_000;

async function copiarResultadoImagen(resultado) {
  const bytes = await resultado.blob.arrayBuffer();
  return { ...resultado, blob: new Blob([bytes], { type: resultado.blob.type }) };
}

async function crearImagenLocal(archivo) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(archivo);
      return { imagen: bitmap, cerrar: () => bitmap.close() };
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
    return { imagen, cerrar: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    throw new ErrorHerramienta('IMAGEN_ARCHIVO_INVALIDO');
  }
}

async function convertirEnDocumento(archivo, opciones) {
  const recurso = await crearImagenLocal(archivo);
  try {
    const { width: ancho, height: alto } = recurso.imagen;
    if (ancho * alto > PIXELES_MAXIMOS) throw new ErrorHerramienta('IMAGEN_DIMENSIONES_EXCESIVAS');
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const contexto = lienzo.getContext('2d');
    if (!contexto) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    contexto.drawImage(recurso.imagen, 0, 0, ancho, alto);
    const blob = await new Promise((resolver) => lienzo.toBlob(resolver, opciones.mime, opciones.calidad));
    if (!blob || blob.type !== opciones.mime) throw new ErrorHerramienta('IMAGEN_FORMATO_NO_DISPONIBLE');
    return { blob, ancho, alto, extension: opciones.extension };
  } finally {
    recurso.cerrar();
  }
}

export async function convertirImagenEnWorker(archivo, formato, calidad) {
  const opciones = validarOpcionesImagen(formato, calidad);
  if (!archivo || archivo.size > TAMANO_MAXIMO) throw new ErrorHerramienta('IMAGEN_ARCHIVO_INVALIDO');
  if (typeof Worker !== 'function') return convertirEnDocumento(archivo, opciones);

  let trabajador;
  try {
    trabajador = new Worker(new URL('./convertidor-imagen.worker.js', import.meta.url), { type: 'module' });
  } catch {
    return convertirEnDocumento(archivo, opciones);
  }

  return new Promise((resolver, rechazar) => {
    let temporizador;
    const terminar = () => {
      if (temporizador !== undefined) clearTimeout(temporizador);
      trabajador.terminate();
    };
    trabajador.addEventListener('message', async ({ data }) => {
      if (data.ready) {
        if (!data.compatible) {
          terminar();
          try {
            resolver(await convertirEnDocumento(archivo, opciones));
          } catch (fallo) {
            rechazar(fallo);
          }
          return;
        }
        temporizador = setTimeout(() => {
          terminar();
          rechazar(new ErrorHerramienta('IMAGEN_TIEMPO_AGOTADO'));
        }, TIEMPO_MAXIMO);
        try {
          trabajador.postMessage({ archivo, opciones });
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
      resolver(await copiarResultadoImagen(data.resultado));
    });
    trabajador.addEventListener('error', () => {
      terminar();
      rechazar(new ErrorHerramienta('IMAGEN_WORKER'));
    });
  });
}