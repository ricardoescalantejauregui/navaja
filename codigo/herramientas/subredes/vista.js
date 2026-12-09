// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { calcularSubred } from './logica.js';

const PREFIJO = 'herramientas.subredes';
const formatoNumero = new Intl.NumberFormat('es-MX');

export function crearVista() {
  return crearMarco({
    id: 'subredes',
    procesar: ({ texto }) => {
      const resultado = calcularSubred(texto);
      return t(`${PREFIJO}.resultado`, {
        ...resultado,
        cantidadDirecciones: formatoNumero.format(resultado.cantidadDirecciones),
        cantidadUsable: formatoNumero.format(resultado.cantidadUsable),
      });
    },
  });
}