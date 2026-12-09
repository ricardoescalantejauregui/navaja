// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const CAMPOS_ADMITIDOS = ['nombre', 'apellidoPaterno', 'apellidoMaterno', 'correo', 'telefono', 'direccion', 'rfc', 'curp'];
const NOMBRES = ['Alba', 'Bruno', 'Celia', 'Damián', 'Elena', 'Fabián', 'Inés', 'Julián', 'Karla', 'Mateo'];
const APELLIDOS = ['Luna', 'Paredes', 'Robles', 'Salazar', 'Torres', 'Vega', 'Zamora', 'Mendoza', 'Cortés', 'Navarro'];
const ESTADOS = ['AS', 'BC', 'BS', 'CC', 'CL', 'CM', 'CS', 'CH', 'DF', 'DG', 'GT', 'GR', 'HG', 'JC', 'MC', 'MN', 'MS', 'NT', 'NL', 'OC', 'PL', 'QT', 'QR', 'SP', 'SL', 'SR', 'TC', 'TS', 'TL', 'VZ', 'YN', 'ZS'];
const ALFABETO_CURP = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

function sinAcentos(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function dosDigitos(valor) {
  return String(valor).padStart(2, '0');
}

function vocalInterna(apellido) {
  return apellido.slice(1).toUpperCase().match(/[AEIOU]/u)?.[0] ?? 'X';
}

function consonanteInterna(texto) {
  return texto.slice(1).toUpperCase().match(/[BCDFGHJKLMNPQRSTVWXYZ]/u)?.[0] ?? 'X';
}

function obtenerDigitoCurp(curp) {
  const suma = Array.from(curp, (caracter, indice) => ALFABETO_CURP.indexOf(caracter) * (18 - indice))
    .reduce((acumulado, valor) => acumulado + valor, 0);
  return String((10 - (suma % 10)) % 10);
}

function crearRegistro(indice) {
  const nombre = NOMBRES[indice % NOMBRES.length];
  const apellidoPaterno = APELLIDOS[indice % APELLIDOS.length];
  const apellidoMaterno = APELLIDOS[(indice + 3) % APELLIDOS.length];
  const anio = 80 + (indice % 20);
  const mes = (indice % 12) + 1;
  const dia = ((indice * 7) % 28) + 1;
  const fecha = `${dosDigitos(anio)}${dosDigitos(mes)}${dosDigitos(dia)}`;
  const prefijoRfc = `${apellidoPaterno.slice(0, 2)}${apellidoMaterno[0]}${nombre[0]}`;
  const homoclave = indice.toString(36).toUpperCase().padStart(3, '0');
  const correo = `${sinAcentos(`${nombre}.${apellidoPaterno}.${indice + 1}`).toLowerCase().replace(/[^a-z0-9.]/g, '')}@ejemplo.test`;
  const curpBase = [
    apellidoPaterno[0],
    vocalInterna(apellidoPaterno),
    apellidoMaterno[0],
    nombre[0],
    fecha,
    indice % 2 === 0 ? 'H' : 'M',
    ESTADOS[indice % ESTADOS.length],
    consonanteInterna(apellidoPaterno),
    consonanteInterna(apellidoMaterno),
    consonanteInterna(nombre),
    '0',
  ].join('').toUpperCase();

  return {
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    correo,
    telefono: `+52 55 0000 ${dosDigitos(indice + 1)}${dosDigitos(indice + 1)}`,
    direccion: `Calle de Prueba ${indice + 1}, Colonia Ficticia, Ciudad de México, 01000`,
    rfc: `${sinAcentos(prefijoRfc).toUpperCase()}${fecha}${homoclave}`,
    curp: `${curpBase}${obtenerDigitoCurp(curpBase)}`,
  };
}

function escaparCsv(valor) {
  return /[",\r\n]/u.test(valor) ? `"${valor.replaceAll('"', '""')}"` : valor;
}

export function generarDatosFalsos(cantidad, campos, formato) {
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 100) {
    throw new ErrorHerramienta('DATOS_CANTIDAD');
  }
  if (formato !== 'json' && formato !== 'csv') throw new ErrorHerramienta('DATOS_FORMATO', { formato });
  const camposElegidos = CAMPOS_ADMITIDOS.filter((campo) => Boolean(campos?.[campo]));
  if (camposElegidos.length === 0) throw new ErrorHerramienta('DATOS_CAMPOS');

  const registros = Array.from({ length: cantidad }, (_, indice) => {
    const registro = crearRegistro(indice);
    return Object.fromEntries(camposElegidos.map((campo) => [campo, registro[campo]]));
  });
  if (formato === 'json') return JSON.stringify(registros, null, 2);

  const encabezado = camposElegidos.map(escaparCsv).join(',');
  const filas = registros.map((registro) => camposElegidos.map((campo) => escaparCsv(registro[campo])).join(','));
  return [encabezado, ...filas].join('\n');
}