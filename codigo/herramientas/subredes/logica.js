// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const MAXIMA_DIRECCION = 0xffffffffn;

function convertirIPv4ANumero(direccion) {
  const octetos = direccion.split('.');
  if (octetos.length !== 4 || octetos.some((octeto) => !/^\d{1,3}$/u.test(octeto) || Number(octeto) > 255)) {
    throw new ErrorHerramienta('IPV4_INVALIDA');
  }
  return octetos.reduce((acumulado, octeto) => (acumulado << 8n) | BigInt(octeto), 0n);
}

function convertirNumeroAIPv4(numero) {
  return [24n, 16n, 8n, 0n]
    .map((desplazamiento) => Number((numero >> desplazamiento) & 0xffn))
    .join('.');
}

export function calcularSubred(texto) {
  const partes = texto.trim().split('/');
  if (partes.length !== 2) throw new ErrorHerramienta('IPV4_INVALIDA');
  const [direccion, textoPrefijo] = partes;
  const numeroIp = convertirIPv4ANumero(direccion);
  if (!/^\d{1,2}$/u.test(textoPrefijo)) throw new ErrorHerramienta('PREFIJO_INVALIDO');
  const prefijo = Number(textoPrefijo);
  if (!Number.isInteger(prefijo) || prefijo < 0 || prefijo > 32) throw new ErrorHerramienta('PREFIJO_INVALIDO');

  const mascara = prefijo === 0 ? 0n : (MAXIMA_DIRECCION << BigInt(32 - prefijo)) & MAXIMA_DIRECCION;
  const comodin = MAXIMA_DIRECCION ^ mascara;
  const red = numeroIp & mascara;
  const broadcast = red | comodin;
  const cantidadDirecciones = 2 ** (32 - prefijo);
  const cantidadUsable = prefijo === 32 ? 1 : prefijo === 31 ? 2 : cantidadDirecciones - 2;
  const primeraDireccion = prefijo >= 31 ? red : red + 1n;
  const ultimaDireccion = prefijo >= 31 ? broadcast : broadcast - 1n;

  return {
    direccion,
    prefijo,
    cidr: `${convertirNumeroAIPv4(red)}/${prefijo}`,
    red: convertirNumeroAIPv4(red),
    broadcast: convertirNumeroAIPv4(broadcast),
    mascara: convertirNumeroAIPv4(mascara),
    comodin: convertirNumeroAIPv4(comodin),
    primeraDireccion: convertirNumeroAIPv4(primeraDireccion),
    ultimaDireccion: convertirNumeroAIPv4(ultimaDireccion),
    cantidadDirecciones,
    cantidadUsable,
  };
}