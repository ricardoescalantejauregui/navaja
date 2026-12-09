// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const ALGORITMOS_ADMITIDOS = new Set(['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']);
const DESPLAZAMIENTOS = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
];
const CONSTANTES_MD5 = Array.from({ length: 64 }, (_, indice) => Math.floor(Math.abs(Math.sin(indice + 1)) * 2 ** 32) >>> 0);

function convertirBytes(datos) {
  if (typeof datos === 'string') return new TextEncoder().encode(datos);
  if (datos instanceof ArrayBuffer) return new Uint8Array(datos);
  if (ArrayBuffer.isView(datos)) return new Uint8Array(datos.buffer, datos.byteOffset, datos.byteLength);
  throw new ErrorHerramienta('HASH_DATOS');
}

function rotarIzquierda(valor, cantidad) {
  return (valor << cantidad) | (valor >>> (32 - cantidad));
}

function calcularMd5(bytes) {
  const longitudRelleno = Math.ceil((bytes.length + 9) / 64) * 64;
  const mensaje = new Uint8Array(longitudRelleno);
  mensaje.set(bytes);
  mensaje[bytes.length] = 0x80;

  const longitudBits = BigInt(bytes.length) * 8n;
  for (let indice = 0; indice < 8; indice += 1) {
    mensaje[longitudRelleno - 8 + indice] = Number((longitudBits >> BigInt(indice * 8)) & 0xffn);
  }

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let desplazamiento = 0; desplazamiento < mensaje.length; desplazamiento += 64) {
    const palabras = new Uint32Array(16);
    for (let indice = 0; indice < 16; indice += 1) {
      const inicio = desplazamiento + indice * 4;
      palabras[indice] = mensaje[inicio]
        | (mensaje[inicio + 1] << 8)
        | (mensaje[inicio + 2] << 16)
        | (mensaje[inicio + 3] << 24);
    }

    let a = a0;
    let b = b0;
    let c = c0;
    let d = d0;
    for (let indice = 0; indice < 64; indice += 1) {
      let funcion;
      let palabra;
      if (indice < 16) {
        funcion = (b & c) | (~b & d);
        palabra = indice;
      } else if (indice < 32) {
        funcion = (d & b) | (~d & c);
        palabra = (5 * indice + 1) % 16;
      } else if (indice < 48) {
        funcion = b ^ c ^ d;
        palabra = (3 * indice + 5) % 16;
      } else {
        funcion = c ^ (b | ~d);
        palabra = (7 * indice) % 16;
      }

      const suma = (a + funcion + CONSTANTES_MD5[indice] + palabras[palabra]) >>> 0;
      const temporal = d;
      d = c;
      c = b;
      b = (b + rotarIzquierda(suma, DESPLAZAMIENTOS[indice])) >>> 0;
      a = temporal;
    }

    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }

  return [a0, b0, c0, d0]
    .flatMap((estado) => [estado & 0xff, (estado >>> 8) & 0xff, (estado >>> 16) & 0xff, (estado >>> 24) & 0xff])
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function convertirHexadecimal(bytes) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function calcularHash(datos, algoritmo = 'SHA-256', sutil = globalThis.crypto?.subtle) {
  if (!ALGORITMOS_ADMITIDOS.has(algoritmo)) throw new ErrorHerramienta('HASH_ALGORITMO', { algoritmo });
  const bytes = convertirBytes(datos);
  if (algoritmo === 'MD5') return calcularMd5(bytes);
  if (typeof sutil?.digest !== 'function') throw new ErrorHerramienta('HASH_CRIPTO');

  try {
    return convertirHexadecimal(await sutil.digest(algoritmo, bytes));
  } catch {
    throw new ErrorHerramienta('HASH_CRIPTO');
  }
}
