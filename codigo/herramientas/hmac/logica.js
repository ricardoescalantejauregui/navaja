// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const ALGORITMOS_ADMITIDOS = new Set(['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']);

function convertirBytes(valor) {
  if (typeof valor === 'string') return new TextEncoder().encode(valor);
  if (valor instanceof ArrayBuffer) return new Uint8Array(valor);
  if (ArrayBuffer.isView(valor)) return new Uint8Array(valor.buffer, valor.byteOffset, valor.byteLength);
  throw new ErrorHerramienta('HMAC_DATOS');
}

function convertirHexadecimal(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function convertirBase64(bytes) {
  return btoa(String.fromCharCode(...bytes));
}

export async function generarHmac(mensaje, clave, algoritmo = 'SHA-256', sutil = globalThis.crypto?.subtle) {
  if (!ALGORITMOS_ADMITIDOS.has(algoritmo)) throw new ErrorHerramienta('HMAC_ALGORITMO', { algoritmo });
  const bytesMensaje = convertirBytes(mensaje);
  const bytesClave = convertirBytes(clave);
  if (bytesClave.length === 0) throw new ErrorHerramienta('HMAC_CLAVE');
  if (typeof sutil?.importKey !== 'function' || typeof sutil?.sign !== 'function') {
    throw new ErrorHerramienta('HMAC_CRIPTO');
  }

  try {
    const claveImportada = await sutil.importKey(
      'raw',
      bytesClave,
      { name: 'HMAC', hash: algoritmo },
      false,
      ['sign'],
    );
    const firma = new Uint8Array(await sutil.sign('HMAC', claveImportada, bytesMensaje));
    return {
      hexadecimal: convertirHexadecimal(firma),
      base64: convertirBase64(firma),
    };
  } catch {
    throw new ErrorHerramienta('HMAC_CRIPTO');
  }
}