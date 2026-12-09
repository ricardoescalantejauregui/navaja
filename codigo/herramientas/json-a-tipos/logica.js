// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const FORMATOS_ADMITIDOS = new Set(['typescript', 'csharp', 'pydantic']);
const PALABRAS_RESERVADAS_PYTHON = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del',
  'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
  'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
]);

function normalizarNombre(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function pascalizar(texto) {
  const palabras = normalizarNombre(texto).split(/[^A-Za-z0-9]+/).filter(Boolean);
  const nombre = palabras.map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1)).join('');
  return /^\d/.test(nombre) ? `Modelo${nombre}` : nombre || 'Modelo';
}

function crearAsignadorNombres() {
  const nombresPorRuta = new Map([['Root', 'Root']]);
  const nombresUsados = new Set(['Root']);
  return {
    obtener(ruta) {
      if (nombresPorRuta.has(ruta)) return nombresPorRuta.get(ruta);
      const base = pascalizar(ruta);
      let nombre = base;
      let sufijo = 2;
      while (nombresUsados.has(nombre)) {
        nombre = `${base}${sufijo}`;
        sufijo += 1;
      }
      nombresUsados.add(nombre);
      nombresPorRuta.set(ruta, nombre);
      return nombre;
    },
  };
}

function inferirTipo(valor, ruta, nombres) {
  if (valor === null) return { clase: 'nulo' };
  if (Array.isArray(valor)) {
    const elementos = valor.map((elemento) => inferirTipo(elemento, `${ruta}/elemento`, nombres));
    return {
      clase: 'arreglo',
      elemento: elementos.reduce((acumulado, actual) => (acumulado ? combinarTipos(acumulado, actual) : actual), null)
        ?? { clase: 'desconocido' },
    };
  }
  if (typeof valor === 'object') {
    const propiedades = new Map();
    for (const [nombre, contenido] of Object.entries(valor)) {
      propiedades.set(nombre, { nombre, tipo: inferirTipo(contenido, `${ruta}/${nombre}`, nombres), opcional: false });
    }
    return { clase: 'objeto', nombre: nombres.obtener(ruta), propiedades };
  }
  if (typeof valor === 'number') return { clase: 'numero' };
  if (typeof valor === 'boolean') return { clase: 'booleano' };
  return { clase: 'texto' };
}

function aplanarTipos(tipo) {
  return tipo.clase === 'union' ? tipo.opciones.flatMap(aplanarTipos) : [tipo];
}

function tiposEquivalentes(primero, segundo) {
  if (primero.clase !== segundo.clase) return false;
  if (primero.clase === 'objeto') return primero.nombre === segundo.nombre;
  return true;
}

function combinarObjetos(primero, segundo) {
  const propiedades = new Map();
  const nombres = new Set([...primero.propiedades.keys(), ...segundo.propiedades.keys()]);
  for (const nombre of nombres) {
    const propiedadPrimera = primero.propiedades.get(nombre);
    const propiedadSegunda = segundo.propiedades.get(nombre);
    if (propiedadPrimera && propiedadSegunda) {
      propiedades.set(nombre, {
        nombre,
        tipo: combinarTipos(propiedadPrimera.tipo, propiedadSegunda.tipo),
        opcional: propiedadPrimera.opcional || propiedadSegunda.opcional,
      });
    } else {
      const propiedad = propiedadPrimera ?? propiedadSegunda;
      propiedades.set(nombre, { ...propiedad, opcional: true });
    }
  }
  return { ...primero, propiedades };
}

function combinarTipos(primero, segundo) {
  const opciones = [];
  for (const tipo of [...aplanarTipos(primero), ...aplanarTipos(segundo)]) {
    const indiceExistente = opciones.findIndex((opcion) => tiposEquivalentes(opcion, tipo));
    if (indiceExistente === -1) {
      opciones.push(tipo);
    } else if (tipo.clase === 'objeto') {
      opciones[indiceExistente] = combinarObjetos(opciones[indiceExistente], tipo);
    } else if (tipo.clase === 'arreglo') {
      opciones[indiceExistente] = {
        clase: 'arreglo',
        elemento: combinarTipos(opciones[indiceExistente].elemento, tipo.elemento),
      };
    }
  }
  return opciones.length === 1 ? opciones[0] : { clase: 'union', opciones };
}

function recopilarModelos(tipo, modelos = [], nombres = new Set()) {
  if (tipo.clase === 'union') {
    for (const opcion of tipo.opciones) recopilarModelos(opcion, modelos, nombres);
  } else if (tipo.clase === 'arreglo') {
    recopilarModelos(tipo.elemento, modelos, nombres);
  } else if (tipo.clase === 'objeto') {
    for (const propiedad of tipo.propiedades.values()) recopilarModelos(propiedad.tipo, modelos, nombres);
    if (!nombres.has(tipo.nombre)) {
      nombres.add(tipo.nombre);
      modelos.push(tipo);
    }
  }
  return modelos;
}

function tiposSinNulos(tipo) {
  return aplanarTipos(tipo).filter((opcion) => opcion.clase !== 'nulo');
}

function contieneNulo(tipo) {
  return aplanarTipos(tipo).some((opcion) => opcion.clase === 'nulo');
}

function tipoTypeScript(tipo) {
  if (tipo.clase === 'union') return tipo.opciones.map(tipoTypeScript).join(' | ');
  if (tipo.clase === 'arreglo') return `Array<${tipoTypeScript(tipo.elemento)}>`;
  if (tipo.clase === 'objeto') return tipo.nombre;
  if (tipo.clase === 'nulo') return 'null';
  if (tipo.clase === 'texto') return 'string';
  if (tipo.clase === 'numero') return 'number';
  if (tipo.clase === 'booleano') return 'boolean';
  return 'unknown';
}

function nombreCampoTypeScript(nombre) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(nombre) ? nombre : JSON.stringify(nombre);
}

function renderizarTypeScript(modelos) {
  return modelos.map((modelo) => {
    const propiedades = [...modelo.propiedades.values()].map((propiedad) =>
      `  ${nombreCampoTypeScript(propiedad.nombre)}${propiedad.opcional ? '?' : ''}: ${tipoTypeScript(propiedad.tipo)};`,
    );
    return `export interface ${modelo.nombre} {\n${propiedades.join('\n')}\n}`;
  }).join('\n\n');
}

function crearNombresCampos(modelo, convertirNombre) {
  const nombres = new Map();
  const usados = new Set();
  for (const propiedad of modelo.propiedades.values()) {
    const base = convertirNombre(propiedad.nombre);
    let nombre = base;
    let sufijo = 2;
    while (usados.has(nombre)) {
      nombre = `${base}${sufijo}`;
      sufijo += 1;
    }
    usados.add(nombre);
    nombres.set(propiedad.nombre, nombre);
  }
  return nombres;
}

function tipoCSharp(tipo) {
  const opciones = tiposSinNulos(tipo);
  if (opciones.length > 1) return 'object';
  const valor = opciones[0] ?? { clase: 'desconocido' };
  if (valor.clase === 'arreglo') return `List<${tipoCSharp(valor.elemento)}>`;
  if (valor.clase === 'objeto') return valor.nombre;
  if (valor.clase === 'texto') return 'string';
  if (valor.clase === 'numero') return 'double';
  if (valor.clase === 'booleano') return 'bool';
  return 'object';
}

function renderizarCSharp(modelos) {
  const clases = modelos.map((modelo) => {
    const nombresCampos = crearNombresCampos(modelo, pascalizar);
    const propiedades = [...modelo.propiedades.values()].map((propiedad) => {
      const tipo = tipoCSharp(propiedad.tipo);
      const nullable = propiedad.opcional || contieneNulo(propiedad.tipo);
      const tipoDeclarado = nullable ? `${tipo}?` : tipo;
      const nombre = nombresCampos.get(propiedad.nombre);
      const valorInicial = nullable ? '' : tipo === 'string' ? ' = string.Empty;' : tipo.startsWith('List<') || modelos.some((item) => item.nombre === tipo) ? ' = new();' : '';
      return `    [JsonPropertyName(${JSON.stringify(propiedad.nombre)})]\n    public ${tipoDeclarado} ${nombre} { get; set; }${valorInicial}`;
    });
    return `public class ${modelo.nombre}\n{\n${propiedades.join('\n')}\n}`;
  });
  return `#nullable enable\nusing System.Collections.Generic;\nusing System.Text.Json.Serialization;\n\n${clases.join('\n\n')}`;
}

function nombreCampoPython(nombre) {
  let resultado = normalizarNombre(nombre)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  if (!resultado) resultado = 'campo';
  if (/^\d/.test(resultado)) resultado = `campo_${resultado}`;
  if (PALABRAS_RESERVADAS_PYTHON.has(resultado)) resultado = `${resultado}_`;
  return resultado;
}

function tipoPython(tipo) {
  if (tipo.clase === 'union') return `Union[${tipo.opciones.map(tipoPython).join(', ')}]`;
  if (tipo.clase === 'arreglo') return `List[${tipoPython(tipo.elemento)}]`;
  if (tipo.clase === 'objeto') return tipo.nombre;
  if (tipo.clase === 'nulo') return 'None';
  if (tipo.clase === 'texto') return 'str';
  if (tipo.clase === 'numero') return 'float';
  if (tipo.clase === 'booleano') return 'bool';
  return 'Any';
}

function renderizarPydantic(modelos) {
  const clases = modelos.map((modelo) => {
    const nombresCampos = crearNombresCampos(modelo, nombreCampoPython);
    const propiedades = [...modelo.propiedades.values()].map((propiedad) => {
      const nombre = nombresCampos.get(propiedad.nombre);
      const tipo = tipoPython(propiedad.tipo);
      const nullable = propiedad.opcional || contieneNulo(propiedad.tipo);
      const tipoDeclarado = nullable ? `Optional[${tipo}]` : tipo;
      const valorInicial = propiedad.opcional ? ' = None' : '';
      const alias = nombre === propiedad.nombre ? '' : ` = Field(${propiedad.opcional ? 'default=None, ' : ''}alias=${JSON.stringify(propiedad.nombre)})`;
      return `    ${nombre}: ${tipoDeclarado}${alias || valorInicial}`;
    });
    return `class ${modelo.nombre}(BaseModel):\n${propiedades.length ? propiedades.join('\n') : '    pass'}`;
  });
  return `from typing import Any, List, Optional, Union\nfrom pydantic import BaseModel, Field\n\n${clases.join('\n\n')}`;
}

export function convertirJsonATipos(texto, formato) {
  if (!FORMATOS_ADMITIDOS.has(formato)) throw new ErrorHerramienta('FORMATO_NO_ADMITIDO', { formato });

  let valor;
  try {
    valor = JSON.parse(texto);
  } catch {
    throw new ErrorHerramienta('JSON_INVALIDO');
  }
  if (valor === null || Array.isArray(valor) || typeof valor !== 'object') {
    throw new ErrorHerramienta('JSON_OBJETO_REQUERIDO');
  }

  const tipoRaiz = inferirTipo(valor, 'Root', crearAsignadorNombres());
  const modelos = recopilarModelos(tipoRaiz);
  if (formato === 'typescript') return renderizarTypeScript(modelos);
  if (formato === 'csharp') return renderizarCSharp(modelos);
  return renderizarPydantic(modelos);
}