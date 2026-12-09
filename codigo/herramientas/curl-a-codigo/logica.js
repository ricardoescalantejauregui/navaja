// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const DESTINOS = new Set(['fetch', 'python', 'csharp']);
const OPCIONES_CON_VALOR = new Set([
  '-X',
  '--request',
  '-H',
  '--header',
  '-d',
  '--data',
  '--data-raw',
  '--data-binary',
  '--json',
  '-u',
  '--user',
  '--url',
]);
const OPCIONES_SIN_VALOR = new Set(['-L', '--location', '-s', '--silent', '-S', '--show-error', '--compressed']);
const OPCIONES_CORTAS_CON_VALOR = new Set(['-X', '-H', '-d', '-u']);
const METODOS_PYTHON = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);
const METODOS_CSHARP = new Map([
  ['GET', 'Get'],
  ['POST', 'Post'],
  ['PUT', 'Put'],
  ['PATCH', 'Patch'],
  ['DELETE', 'Delete'],
  ['HEAD', 'Head'],
  ['OPTIONS', 'Options'],
]);

function lanzarComandoInvalido() {
  throw new ErrorHerramienta('COMANDO_INVALIDO');
}

function tokenizar(comando) {
  const tokens = [];
  let token = '';
  let iniciado = false;
  let comilla = null;

  function cerrarToken() {
    if (!iniciado) return;
    tokens.push(token);
    token = '';
    iniciado = false;
  }

  for (let indice = 0; indice < comando.length; indice += 1) {
    const caracter = comando[indice];
    const siguiente = comando[indice + 1];

    if (comilla === "'") {
      if (caracter === "'") comilla = null;
      else token += caracter;
      continue;
    }

    if (comilla === '"') {
      if (caracter === '"') {
        comilla = null;
      } else if (caracter === '\\') {
        if (siguiente === '\n') {
          indice += 1;
        } else if (siguiente === '\r' && comando[indice + 2] === '\n') {
          indice += 2;
        } else if ('"\\$`'.includes(siguiente)) {
          token += siguiente;
          indice += 1;
        } else {
          token += caracter;
        }
      } else {
        token += caracter;
      }
      continue;
    }

    if (caracter === "'" || caracter === '"') {
      comilla = caracter;
      iniciado = true;
    } else if (/\s/.test(caracter)) {
      cerrarToken();
    } else if (caracter === '\\') {
      if (siguiente === '\n') {
        indice += 1;
      } else if (siguiente === '\r' && comando[indice + 2] === '\n') {
        indice += 2;
      } else if (siguiente === undefined) {
        lanzarComandoInvalido();
      } else {
        token += siguiente;
        iniciado = true;
        indice += 1;
      }
    } else {
      token += caracter;
      iniciado = true;
    }
  }

  if (comilla !== null) lanzarComandoInvalido();
  cerrarToken();
  return tokens;
}

function separarOpcion(token) {
  if (token.startsWith('--')) {
    const separador = token.indexOf('=');
    if (separador >= 0) return { opcion: token.slice(0, separador), valor: token.slice(separador + 1) };
    return { opcion: token, valor: null };
  }
  const opcion = token.slice(0, 2);
  if (OPCIONES_CORTAS_CON_VALOR.has(opcion) && token.length > 2) {
    return { opcion, valor: token.slice(2) };
  }
  return { opcion: token, valor: null };
}

function agregarCabecera(peticion, texto) {
  const separador = texto.indexOf(':');
  const nombre = texto.slice(0, separador).trim();
  const valor = texto.slice(separador + 1).trim();
  if (separador <= 0 || nombre === '' || valor === '') {
    throw new ErrorHerramienta('CABECERA_INVALIDA', { cabecera: texto });
  }
  peticion.cabeceras.push({ nombre, valor });
}

function agregarUsuario(peticion, texto) {
  const separador = texto.indexOf(':');
  if (separador <= 0 || texto.slice(separador + 1) === '') {
    throw new ErrorHerramienta('USUARIO_INVALIDO');
  }
  peticion.usuario = {
    nombre: texto.slice(0, separador),
    contrasena: texto.slice(separador + 1),
  };
}

function procesarOpcion(peticion, opcion, valor, cuerpos) {
  if (opcion === '-X' || opcion === '--request') {
    if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(valor)) lanzarComandoInvalido();
    peticion.metodo = valor.toUpperCase();
  } else if (opcion === '-H' || opcion === '--header') {
    agregarCabecera(peticion, valor);
  } else if (['-d', '--data', '--data-raw', '--data-binary', '--json'].includes(opcion)) {
    cuerpos.push(valor);
    if (opcion === '--json') {
      if (!peticion.cabeceras.some(({ nombre }) => nombre.toLowerCase() === 'content-type')) {
        peticion.cabeceras.push({ nombre: 'Content-Type', valor: 'application/json' });
      }
      if (!peticion.cabeceras.some(({ nombre }) => nombre.toLowerCase() === 'accept')) {
        peticion.cabeceras.push({ nombre: 'Accept', valor: 'application/json' });
      }
    }
  } else if (opcion === '-u' || opcion === '--user') {
    agregarUsuario(peticion, valor);
  } else if (opcion === '--url') {
    if (peticion.url !== null) lanzarComandoInvalido();
    peticion.url = valor;
  }
}

function analizar(comando) {
  const tokens = tokenizar(comando);
  if (!/^curl(?:\.exe)?$/i.test(tokens[0] ?? '')) lanzarComandoInvalido();

  const peticion = { url: null, metodo: null, cabeceras: [], cuerpo: null, usuario: null };
  const cuerpos = [];
  for (let indice = 1; indice < tokens.length; indice += 1) {
    const token = tokens[indice];
    if (!token.startsWith('-')) {
      if (peticion.url !== null || token === '') lanzarComandoInvalido();
      peticion.url = token;
      continue;
    }

    if (/^-[LsS]+$/.test(token) || OPCIONES_SIN_VALOR.has(token)) continue;
    const { opcion, valor: valorAdjunto } = separarOpcion(token);
    if (!OPCIONES_CON_VALOR.has(opcion)) {
      throw new ErrorHerramienta('OPCION_NO_ADMITIDA', { opcion });
    }
    const valor = valorAdjunto ?? tokens[indice + 1];
    if (valor === undefined || valor === '') lanzarComandoInvalido();
    if (valorAdjunto === null) indice += 1;
    procesarOpcion(peticion, opcion, valor, cuerpos);
  }

  if (peticion.url === null || peticion.url === '') throw new ErrorHerramienta('URL_FALTANTE');
  peticion.cuerpo = cuerpos.length > 0 ? cuerpos.join('&') : null;
  peticion.metodo ??= peticion.cuerpo === null ? 'GET' : 'POST';
  return peticion;
}

function escaparPython(valor) {
  return `'${valor
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\r', '\\r')
    .replaceAll('\n', '\\n')
    .replaceAll('\t', '\\t')}'`;
}

function escaparCsharp(valor) {
  return `"${valor
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replaceAll('\r', '\\r')
    .replaceAll('\n', '\\n')
    .replaceAll('\t', '\\t')}"`;
}

function generarFetch(peticion) {
  const lineas = [];
  if (peticion.cabeceras.length > 0 || peticion.usuario !== null) {
    lineas.push('const cabeceras = new Headers();');
    for (const { nombre, valor } of peticion.cabeceras) {
      lineas.push(`cabeceras.append(${JSON.stringify(nombre)}, ${JSON.stringify(valor)});`);
    }
    if (peticion.usuario !== null) {
      const credenciales = `${peticion.usuario.nombre}:${peticion.usuario.contrasena}`;
      lineas.push(`cabeceras.append("Authorization", \`Basic \${btoa(${JSON.stringify(credenciales)})}\`);`);
    }
    lineas.push('');
  }

  lineas.push(`const respuesta = await fetch(${JSON.stringify(peticion.url)}, {`);
  lineas.push(`  method: ${JSON.stringify(peticion.metodo)},`);
  if (peticion.cabeceras.length > 0 || peticion.usuario !== null) lineas.push('  headers: cabeceras,');
  if (peticion.cuerpo !== null) lineas.push(`  body: ${JSON.stringify(peticion.cuerpo)},`);
  lineas.push('});', '', 'const datos = await respuesta.text();');
  return lineas.join('\n');
}

function generarPython(peticion) {
  const lineas = ['import requests', ''];
  if (peticion.cabeceras.length > 0) {
    lineas.push('cabeceras = dict([');
    for (const { nombre, valor } of peticion.cabeceras) {
      lineas.push(`    (${escaparPython(nombre)}, ${escaparPython(valor)}),`);
    }
    lineas.push('])', '');
  }

  const metodo = peticion.metodo.toLowerCase();
  const llamada = METODOS_PYTHON.has(peticion.metodo)
    ? `requests.${metodo}(${escaparPython(peticion.url)}`
    : `requests.request(${escaparPython(peticion.metodo)}, ${escaparPython(peticion.url)}`;
  const argumentos = [];
  if (peticion.cabeceras.length > 0) argumentos.push('headers=cabeceras');
  if (peticion.cuerpo !== null) argumentos.push(`data=${escaparPython(peticion.cuerpo)}`);
  if (peticion.usuario !== null) {
    argumentos.push(`auth=(${escaparPython(peticion.usuario.nombre)}, ${escaparPython(peticion.usuario.contrasena)})`);
  }
  lineas.push(`respuesta = ${llamada}${argumentos.map((argumento) => `, ${argumento}`).join('')})`);
  lineas.push('contenido = respuesta.text');
  return lineas.join('\n');
}

function generarCsharp(peticion) {
  const metodo = METODOS_CSHARP.has(peticion.metodo)
    ? `HttpMethod.${METODOS_CSHARP.get(peticion.metodo)}`
    : `new HttpMethod(${escaparCsharp(peticion.metodo)})`;
  const lineas = [
    'using System.Net.Http.Headers;',
    'using System.Text;',
    '',
    'using var cliente = new HttpClient();',
    `using var solicitud = new HttpRequestMessage(${metodo}, ${escaparCsharp(peticion.url)});`,
  ];
  if (peticion.cuerpo !== null) lineas.push(`solicitud.Content = new StringContent(${escaparCsharp(peticion.cuerpo)});`);
  for (const { nombre, valor } of peticion.cabeceras) {
    lineas.push(`if (!solicitud.Headers.TryAddWithoutValidation(${escaparCsharp(nombre)}, ${escaparCsharp(valor)}))`);
    lineas.push('{');
    lineas.push('    solicitud.Content ??= new ByteArrayContent([]);');
    lineas.push(`    solicitud.Content.Headers.TryAddWithoutValidation(${escaparCsharp(nombre)}, ${escaparCsharp(valor)});`);
    lineas.push('}');
  }
  if (peticion.usuario !== null) {
    const credenciales = `${peticion.usuario.nombre}:${peticion.usuario.contrasena}`;
    lineas.push(
      `solicitud.Headers.Authorization = new AuthenticationHeaderValue("Basic", Convert.ToBase64String(Encoding.UTF8.GetBytes(${escaparCsharp(credenciales)})));`,
    );
  }
  lineas.push('', 'using var respuesta = await cliente.SendAsync(solicitud);');
  lineas.push('var contenido = await respuesta.Content.ReadAsStringAsync();');
  return lineas.join('\n');
}

export function convertirCurl(comando, destino) {
  if (typeof comando !== 'string' || comando.trim() === '') throw new ErrorHerramienta('ENTRADA_VACIA');
  if (!DESTINOS.has(destino)) throw new ErrorHerramienta('DESTINO_NO_ADMITIDO', { destino });
  const peticion = analizar(comando.trim());
  if (destino === 'fetch') return generarFetch(peticion);
  if (destino === 'python') return generarPython(peticion);
  return generarCsharp(peticion);
}