// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { probarRegex } from './logica.js';

self.addEventListener('message', ({ data }) => {
  try {
    self.postMessage({ resultado: probarRegex(data.patron, data.banderas, data.texto, data.reemplazo) });
  } catch (fallo) {
    const error = fallo instanceof ErrorHerramienta
      ? { codigo: fallo.codigo, datos: fallo.datos }
      : { codigo: 'REGEX_WORKER', datos: {} };
    self.postMessage({ error });
  }
});

self.postMessage({ ready: true });