// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function convertirHexadecimal(rojo, verde, azul) {
  return `#${[rojo, verde, azul].map((canal) => canal.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export function extraerPaleta(pixeles, cantidad = 5) {
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 10) {
    throw new ErrorHerramienta('PALETA_CANTIDAD');
  }
  if (!ArrayBuffer.isView(pixeles) || pixeles.BYTES_PER_ELEMENT !== 1 || pixeles.length % 4 !== 0) {
    throw new ErrorHerramienta('PALETA_DATOS_INVALIDOS');
  }

  const grupos = new Map();
  for (let indice = 0; indice < pixeles.length; indice += 4) {
    const [rojo, verde, azul, alfa] = pixeles.slice(indice, indice + 4);
    if (alfa < 128) continue;
    const clave = `${rojo >> 3},${verde >> 3},${azul >> 3}`;
    const grupo = grupos.get(clave) ?? { cantidad: 0, rojo: 0, verde: 0, azul: 0 };
    grupo.cantidad += 1;
    grupo.rojo += rojo;
    grupo.verde += verde;
    grupo.azul += azul;
    grupos.set(clave, grupo);
  }

  if (grupos.size === 0) throw new ErrorHerramienta('PALETA_SIN_COLORES');
  return [...grupos.values()]
    .sort((primero, segundo) => segundo.cantidad - primero.cantidad)
    .slice(0, cantidad)
    .map((grupo) => convertirHexadecimal(
      Math.round(grupo.rojo / grupo.cantidad),
      Math.round(grupo.verde / grupo.cantidad),
      Math.round(grupo.azul / grupo.cantidad),
    ));
}