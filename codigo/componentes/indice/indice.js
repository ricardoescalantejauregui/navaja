// SPDX-License-Identifier: AGPL-3.0-only
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { crearFilaHerramienta } from '../fila-herramienta/fila-herramienta.js';

export function crearGrupoIndice({ categoria, titulo, idTitulo, herramientas, alCambiarFavorito }) {
  const idDelTitulo = idTitulo ?? `categoria-${categoria}`;
  const nombreGrupo = titulo ?? t(`categorias.${categoria}`);
  return el(
    'section',
    { clase: 'indice__grupo', 'aria-labelledby': idDelTitulo },
    el('h2', { clase: 'indice__titulo', id: idDelTitulo }, nombreGrupo),
    el(
      'ul',
      { clase: 'indice__lista' },
      herramientas.map((herramienta) => crearFilaHerramienta(herramienta, { alCambiarFavorito })),
    ),
  );
}
