// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { calcularHash } from './logica.js';

self.addEventListener('message', async ({ data }) => {
  try {
    const bytes = await data.archivo.arrayBuffer();
    const resultado = await calcularHash(bytes, data.algoritmo);
    self.postMessage({ resultado });
  } catch (fallo) {
    const error = fallo instanceof ErrorHerramienta
      ? { codigo: fallo.codigo, datos: fallo.datos }
      : { codigo: 'HASH_WORKER', datos: {} };
    self.postMessage({ error });
  }
});