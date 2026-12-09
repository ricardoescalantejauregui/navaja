// SPDX-License-Identifier: AGPL-3.0-only
import { calcularReduccion } from './logica.js';
import { convertirImagenEnWorker } from '../convertidor-imagen/adaptador.js';

export async function comprimirImagen(archivo, formato, calidad) {
  const resultado = await convertirImagenEnWorker(archivo, formato, calidad);
  return {
    ...resultado,
    ...calcularReduccion(archivo.size, resultado.blob.size),
  };
}