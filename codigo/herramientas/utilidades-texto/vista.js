// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { procesarTexto } from './logica.js';

const PREFIJO = 'herramientas.utilidades-texto';

export function crearVista() {
  return crearMarco({
    id: 'utilidades-texto',
    opciones: [
      { nombre: 'accion', valores: ['contar', 'ordenar', 'quitar-duplicados', 'cambiar-caso'] },
      { nombre: 'formato', valores: ['camel', 'snake', 'kebab', 'pascal', 'titulo'] },
    ],
    procesar: ({ texto, opciones }) => {
      const resultado = procesarTexto(texto, opciones.accion, opciones.formato);
      if (typeof resultado !== 'object') return resultado;
      return t(`${PREFIJO}.resultadoConteo`, resultado);
    },
  });
}