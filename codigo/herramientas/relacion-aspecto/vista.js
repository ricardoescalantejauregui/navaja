// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { calcularRelacionAspecto } from './logica.js';

const PREFIJO = 'herramientas.relacion-aspecto';
const formatoFactor = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

export function crearVista() {
  return crearMarco({
    id: 'relacion-aspecto',
    entrada: { inicial: '1920' },
    campos: [{ nombre: 'alto', tipo: 'number', inicial: '1080' }],
    procesar: ({ texto, campos }) => {
      const resultado = calcularRelacionAspecto(Number(texto.trim()), Number(campos.alto));
      return t(`${PREFIJO}.resultado`, {
        proporcion: resultado.proporcion,
        factor: formatoFactor.format(resultado.factor),
      });
    },
  });
}