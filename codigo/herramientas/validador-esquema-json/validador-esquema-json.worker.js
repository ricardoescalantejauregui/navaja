// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { validarJsonEsquema } from './logica.js';

self.addEventListener('message', ({ data }) => {
  try {
    self.postMessage({ resultado: validarJsonEsquema(data.json, data.esquema) });
  } catch (fallo) {
    const error = fallo instanceof ErrorHerramienta
      ? { codigo: fallo.codigo, datos: fallo.datos }
      : { codigo: 'ESQUEMA_WORKER', datos: {} };
    self.postMessage({ error });
  }
});

self.postMessage({ ready: true });