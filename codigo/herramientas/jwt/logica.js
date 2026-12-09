// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function decodificarSegmento(segmento) {
  const base64 = segmento.replaceAll('-', '+').replaceAll('_', '/');
  const relleno = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const bytes = Uint8Array.from(atob(relleno), (caracter) => caracter.charCodeAt(0));
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

const fechaDeSegundos = (valor) => (typeof valor === 'number' ? new Date(valor * 1000) : null);

export function decodificarJwt(token, ahora = new Date()) {
  const partes = token.trim().split('.');
  if (partes.length !== 3) throw new ErrorHerramienta('JWT_SEGMENTOS');

  let cabecera;
  let carga;
  try {
    cabecera = decodificarSegmento(partes[0]);
    carga = decodificarSegmento(partes[1]);
  } catch {
    throw new ErrorHerramienta('JWT_INVALIDO');
  }

  const expira = fechaDeSegundos(carga.exp);
  return {
    cabecera,
    carga,
    fechas: { emitido: fechaDeSegundos(carga.iat), expira, noAntes: fechaDeSegundos(carga.nbf) },
    expirado: expira ? expira < ahora : null,
  };
}

function decodificarFirma(segmento) {
  if (!/^[A-Za-z0-9_-]+$/.test(segmento)) return null;

  const base64 = segmento.replaceAll('-', '+').replaceAll('_', '/');
  const relleno = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  try {
    const bytes = Uint8Array.from(atob(relleno), (caracter) => caracter.charCodeAt(0));
    return bytes.length === 32 ? bytes : null;
  } catch {
    return null;
  }
}

export async function verificarFirmaJwt(token, clave, sutil) {
  if (typeof clave !== 'string' || clave === '') return null;

  const { cabecera } = decodificarJwt(token);
  if (cabecera.alg !== 'HS256') {
    throw new ErrorHerramienta('JWT_ALGORITMO_NO_ADMITIDO', { algoritmo: cabecera.alg ?? 'desconocido' });
  }
  if (typeof sutil?.importKey !== 'function' || typeof sutil?.verify !== 'function') {
    throw new ErrorHerramienta('JWT_CRIPTO_NO_DISPONIBLE');
  }

  const partes = token.trim().split('.');
  const firma = decodificarFirma(partes[2]);
  if (firma === null) return false;

  try {
    const claveImportada = await sutil.importKey(
      'raw',
      new TextEncoder().encode(clave),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const mensaje = new TextEncoder().encode(`${partes[0]}.${partes[1]}`);
    return await sutil.verify({ name: 'HMAC' }, claveImportada, firma, mensaje);
  } catch {
    throw new ErrorHerramienta('JWT_CRIPTO_NO_DISPONIBLE');
  }
}
