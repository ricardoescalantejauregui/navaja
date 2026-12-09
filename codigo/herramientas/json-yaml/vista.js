// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { convertirJsonAYaml, convertirYamlAJson } from './logica.js';

export function crearVista() {
  let conversionActual = 'json-a-yaml';
  const salida = crearSalidaTexto();
  salida.descargas = [
    {
      etiqueta: t('marco.descargar'),
      obtener: () => {
        const esYaml = conversionActual === 'json-a-yaml';
        return {
          blob: new Blob([salida.textoACopiar()], { type: esYaml ? 'application/yaml' : 'application/json' }),
          nombre: t(`herramientas.json-yaml.${esYaml ? 'archivoYaml' : 'archivoJson'}`),
        };
      },
    },
  ];

  return crearMarco({
    id: 'json-yaml',
    entrada: {
      archivoComoTexto: true,
      aceptar: '.json,.yaml,.yml,application/json,application/yaml,text/yaml,text/plain',
    },
    opciones: [{ nombre: 'conversion', valores: ['json-a-yaml', 'yaml-a-json'] }],
    salida,
    procesar: ({ texto, opciones }) => {
      conversionActual = opciones.conversion;
      return conversionActual === 'json-a-yaml' ? convertirJsonAYaml(texto) : convertirYamlAJson(texto);
    },
  });
}