// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { analizarUserAgent } from './logica.js';

const PREFIJO = 'herramientas.analizador-user-agent';

export function crearVista() {
  return crearMarco({
    id: 'analizador-user-agent',
    entrada: { inicial: navigator.userAgent },
    procesar: ({ texto }) => {
      const resultado = analizarUserAgent(texto);
      return t(`${PREFIJO}.resultado`, {
        navegador: t(`${PREFIJO}.navegadores.${resultado.navegador}`),
        version: resultado.version || t(`${PREFIJO}.versionDesconocida`),
        sistema: t(`${PREFIJO}.sistemas.${resultado.sistema}`),
        dispositivo: t(`${PREFIJO}.dispositivos.${resultado.dispositivo}`),
      });
    },
  });
}