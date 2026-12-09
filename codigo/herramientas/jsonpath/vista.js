// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { consultarJsonPath } from './logica.js';

const PREFIJO = 'herramientas.jsonpath';

export function crearVista() {
  return crearMarco({
    id: 'jsonpath',
    campos: [{ nombre: 'json', tipo: 'textarea' }],
    entrada: {
      hayEntrada: ({ texto, campos }) => texto !== '' && campos.json !== '',
    },
    procesar: ({ texto, campos }) => {
      const resultados = consultarJsonPath(campos.json, texto);
      return {
        texto: JSON.stringify(resultados, null, 2),
        nota: t(`${PREFIJO}.resumen`, { cantidad: resultados.length }),
      };
    },
  });
}