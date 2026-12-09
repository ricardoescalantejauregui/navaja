// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { optimizarSvgTexto } from './adaptador.js';

const PREFIJO = 'herramientas.optimizador-svg';

export function crearVista() {
  return crearMarco({
    id: 'optimizador-svg',
    salida: crearSalidaTexto({ archivo: { nombre: t(`${PREFIJO}.archivo`), tipo: 'image/svg+xml' } }),
    procesar: ({ texto }) => {
      const resultado = optimizarSvgTexto(texto);
      return {
        texto: resultado.svg,
        nota: t(`${PREFIJO}.resumen`, {
          nodos: resultado.nodosEliminados,
          atributos: resultado.atributosEliminados,
        }),
      };
    },
  });
}