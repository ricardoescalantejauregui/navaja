// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const EXTENSIONES_ADMITIDAS = new Set(['woff', 'woff2', 'ttf', 'otf']);
const TAMANO_MAXIMO = 10 * 1024 * 1024;

export async function cargarFuenteLocal(archivo, familia) {
  const extension = archivo?.name?.split('.').at(-1)?.toLowerCase();
  if (!archivo || !EXTENSIONES_ADMITIDAS.has(extension) || archivo.size > TAMANO_MAXIMO) {
    throw new ErrorHerramienta('FUENTE_ARCHIVO_INVALIDO');
  }
  if (typeof FontFace !== 'function' || !globalThis.document?.fonts) {
    throw new ErrorHerramienta('FUENTE_API_NO_DISPONIBLE');
  }

  try {
    const fuente = new FontFace(familia, await archivo.arrayBuffer());
    await fuente.load();
    document.fonts.add(fuente);
    return fuente;
  } catch {
    throw new ErrorHerramienta('FUENTE_ARCHIVO_INVALIDO');
  }
}