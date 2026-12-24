// Las condiciones generales que se aceptan junto con cada propuesta (ADR-117; doc 33 de la boveda, version limpia
// cerrada con Ruben el 29/10). Sin ellas, la aceptacion solo cubre la propuesta: la Ley 7/1998 (art. 5.1) exige
// ensenarlas antes y dar un ejemplar, y la Ley 1/1998 de politica linguistica (art. 15.3) las quiere en castellano y en
// catalan, en ejemplares separados.
//
// El texto vive en `src/data/condiciones-v<n>.json` y NO se edita: un cambio es una version nueva (otro fichero y
// otro numero aqui), porque cada aceptacion guarda la version y la huella del texto que se le enseno al cliente.
import V1 from '@/data/condiciones-v1.json';
import V2 from '@/data/condiciones-v2.json';
import { jsonCanonico, sha256Hex } from './canonico';

export type Lengua = 'es' | 'ca';
export const LENGUAS: readonly Lengua[] = ['es', 'ca'];

export interface Clausula {
  titulo: string;
  puntos: string[];
}

export interface TextoCondiciones {
  titulo: string;
  intro: string[];
  clausulas: Clausula[];
  anexo: Clausula;
}

export interface Condiciones {
  version: number;
  /** Dia desde el que se aplican, `AAAA-MM-DD`. */
  enVigor: string;
  texto: Record<Lengua, TextoCondiciones>;
}

/**
 * Todas las versiones, para siempre: una propuesta queda atada a la que se le enseno (clausula 12, ADR-129), aunque despues
 * haya otra. `enVigor` entra en la huella: no se cambia una vez publicada ninguna propuesta con esa version.
 */
const VERSIONES: Record<number, Condiciones> = {
  1: { version: 1, enVigor: '2026-10-30', texto: V1 as Record<Lengua, TextoCondiciones> },
  2: { version: 2, enVigor: '2026-12-24', texto: V2 as Record<Lengua, TextoCondiciones> },
};

/** Las vigentes: las de la pagina publica y las que lleva una propuesta nueva. */
export const CONDICIONES: Condiciones = VERSIONES[2];

export function condicionesVersion(version: number): Condiciones | null {
  return Object.hasOwn(VERSIONES, version) ? VERSIONES[version] : null;
}

/** La huella del texto de una lengua: lo que se guarda con la aceptacion para saber que se enseno exactamente. */
export function huellaCondiciones(lengua: Lengua, c: Condiciones = CONDICIONES): string {
  return sha256Hex(jsonCanonico({ version: c.version, enVigor: c.enVigor, lengua, texto: c.texto[lengua] }));
}

/** La ruta publica de las condiciones en esa lengua: las vigentes o, con `version`, una concreta. */
export function rutaCondiciones(lengua: Lengua, version?: number): string {
  return `/${lengua}/legal/condiciones${version === undefined ? '' : `/${version}`}`;
}
