// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function escaparAtributo(texto) {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll("'", '&#39;');
}

export function generarMetadatosOpenGraph({ titulo, descripcion = '', sitio = '', url = '', imagen = '' } = {}) {
  if (typeof titulo !== 'string' || titulo.trim() === '') throw new ErrorHerramienta('OG_TITULO');
  if (titulo.length > 120) throw new ErrorHerramienta('OG_TITULO_LARGO');
  if (typeof descripcion !== 'string' || descripcion.length > 200) throw new ErrorHerramienta('OG_DESCRIPCION_LARGA');

  const etiquetas = [
    `<meta property="og:title" content="${escaparAtributo(titulo)}">`,
    `<meta name="twitter:title" content="${escaparAtributo(titulo)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ];
  if (descripcion) {
    etiquetas.push(`<meta property="og:description" content="${escaparAtributo(descripcion)}">`);
    etiquetas.push(`<meta name="twitter:description" content="${escaparAtributo(descripcion)}">`);
  }
  if (sitio) etiquetas.push(`<meta property="og:site_name" content="${escaparAtributo(sitio)}">`);
  if (url) etiquetas.push(`<meta property="og:url" content="${escaparAtributo(url)}">`);
  if (imagen) {
    etiquetas.push(`<meta property="og:image" content="${escaparAtributo(imagen)}">`);
    etiquetas.push(`<meta name="twitter:image" content="${escaparAtributo(imagen)}">`);
  }
  return etiquetas.join('\n');
}