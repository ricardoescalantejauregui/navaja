// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { analizarXml } from '../formateador-xml/adaptador.js';
import { optimizarSvg } from './logica.js';

const TAMANO_MAXIMO = 1024 * 1024;

export function optimizarSvgTexto(texto) {
  if (new TextEncoder().encode(texto).length > TAMANO_MAXIMO) {
    throw new ErrorHerramienta('SVG_DEMASIADO_GRANDE');
  }
  try {
    return optimizarSvg(analizarXml(texto));
  } catch (fallo) {
    if (fallo.codigo === 'XML_DOCTYPE_NO_ADMITIDO') throw new ErrorHerramienta('SVG_DOCTYPE_NO_ADMITIDO');
    if (fallo.codigo === 'XML_INVALIDO') {
      throw new ErrorHerramienta('SVG_INVALIDO', { detalle: fallo.datos?.detalle ?? 'El documento no está bien formado.' });
    }
    throw fallo;
  }
}