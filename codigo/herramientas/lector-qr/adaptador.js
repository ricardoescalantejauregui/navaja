// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { extraerTextoQr } from './logica.js';

export async function leerImagenQr(archivo, Detector = globalThis.BarcodeDetector, crearImagen = globalThis.createImageBitmap) {
  if (typeof Detector !== 'function' || typeof crearImagen !== 'function') {
    throw new ErrorHerramienta('QR_API_NO_DISPONIBLE');
  }

  let imagen;
  try {
    imagen = await crearImagen(archivo);
  } catch {
    throw new ErrorHerramienta('QR_IMAGEN_INVALIDA');
  }

  try {
    const detector = new Detector({ formats: ['qr_code'] });
    return extraerTextoQr(await detector.detect(imagen));
  } catch (fallo) {
    if (fallo instanceof ErrorHerramienta) throw fallo;
    throw new ErrorHerramienta('QR_LECTOR_ERROR');
  } finally {
    imagen.close?.();
  }
}