// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

export function calcularHashEnWorker(archivo, algoritmo) {
  if (typeof Worker !== 'function') throw new ErrorHerramienta('HASH_WORKER');

  return new Promise((resolver, rechazar) => {
    let trabajador;
    try {
      trabajador = new Worker(new URL('./hash.worker.js', import.meta.url), { type: 'module' });
    } catch {
      rechazar(new ErrorHerramienta('HASH_WORKER'));
      return;
    }

    trabajador.addEventListener('message', ({ data }) => {
      trabajador.terminate();
      if (data.error) {
        rechazar(new ErrorHerramienta(data.error.codigo, data.error.datos));
        return;
      }
      resolver(data.resultado);
    }, { once: true });
    trabajador.addEventListener('error', () => {
      trabajador.terminate();
      rechazar(new ErrorHerramienta('HASH_WORKER'));
    }, { once: true });

    try {
      trabajador.postMessage({ archivo, algoritmo });
    } catch {
      trabajador.terminate();
      rechazar(new ErrorHerramienta('HASH_WORKER'));
    }
  });
}