// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { crearPaqueteFavicon } from './logica.js';

const TAMANOS = [16, 32, 48, 180, 192, 512];
const TAMANO_MAXIMO = 10 * 1024 * 1024;
const PIXELES_MAXIMOS = 40_000_000;
const TIEMPO_MAXIMO_WORKER = 3000;

async function codificarLienzo(lienzo) {
  if (typeof lienzo.convertToBlob === 'function') {
    return new Uint8Array(await (await lienzo.convertToBlob({ type: 'image/png' })).arrayBuffer());
  }
  const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
  if (!blob) throw new ErrorHerramienta('FAVICON_API_NO_DISPONIBLE');
  return new Uint8Array(await blob.arrayBuffer());
}

async function crearIconos(imagen, crearLienzo, obtenerContexto) {
  const iconos = {};
  for (const tamano of TAMANOS) {
    const lienzo = crearLienzo(tamano);
    const contexto = obtenerContexto(lienzo);
    if (!contexto) throw new ErrorHerramienta('FAVICON_API_NO_DISPONIBLE');
    contexto.clearRect(0, 0, tamano, tamano);
    contexto.drawImage(imagen, 0, 0, tamano, tamano);
    iconos[tamano] = await codificarLienzo(lienzo);
  }
  return iconos;
}

async function crearPaqueteEnDocumento(archivo, nombre) {
  if (typeof createImageBitmap !== 'function') throw new ErrorHerramienta('FAVICON_API_NO_DISPONIBLE');
  let imagen;
  try {
    imagen = await createImageBitmap(archivo);
  } catch {
    throw new ErrorHerramienta('FAVICON_IMAGEN_INVALIDA');
  }
  try {
    if (imagen.width !== imagen.height) throw new ErrorHerramienta('FAVICON_IMAGEN_CUADRADA');
    if (imagen.width * imagen.height > PIXELES_MAXIMOS) throw new ErrorHerramienta('FAVICON_IMAGEN_DIMENSIONES');
    const iconos = await crearIconos(
      imagen,
      (tamano) => Object.assign(document.createElement('canvas'), { width: tamano, height: tamano }),
      (lienzo) => lienzo.getContext('2d'),
    );
    return { paquete: crearPaqueteFavicon(iconos, nombre), icono: iconos[192], nombre: nombre.trim() };
  } finally {
    imagen.close();
  }
}

export async function generarPaqueteFaviconEnWorker(archivo, nombre) {
  if (typeof nombre !== 'string' || nombre.trim() === '') throw new ErrorHerramienta('FAVICON_NOMBRE');
  if (!archivo || archivo.size > TAMANO_MAXIMO) throw new ErrorHerramienta('FAVICON_IMAGEN_INVALIDA');
  if (typeof Worker !== 'function') return crearPaqueteEnDocumento(archivo, nombre);

  let trabajador;
  try {
    trabajador = new Worker(new URL('./generador-favicons.worker.js', import.meta.url), { type: 'module' });
  } catch {
    return crearPaqueteEnDocumento(archivo, nombre);
  }

  return new Promise((resolver, rechazar) => {
    let temporizador;
    const terminar = () => {
      if (temporizador !== undefined) clearTimeout(temporizador);
      trabajador.terminate();
    };
    const usarAlternativaLocal = async () => {
      terminar();
      try {
        resolver(await crearPaqueteEnDocumento(archivo, nombre));
      } catch (fallo) {
        rechazar(fallo);
      }
    };

    trabajador.addEventListener('message', async ({ data }) => {
      if (data.ready) {
        if (!data.compatible) {
          usarAlternativaLocal();
          return;
        }
        temporizador = setTimeout(usarAlternativaLocal, TIEMPO_MAXIMO_WORKER);
        try {
          trabajador.postMessage({ archivo, nombre });
        } catch {
          usarAlternativaLocal();
        }
        return;
      }
      terminar();
      if (data.error) {
        rechazar(new ErrorHerramienta(data.error.codigo, data.error.datos));
        return;
      }
      resolver({ ...data.resultado, nombre: nombre.trim() });
    });
    trabajador.addEventListener('error', () => {
      usarAlternativaLocal();
    });
  });
}