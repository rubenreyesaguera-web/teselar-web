// Las condiciones particulares de cada producto (doc 47 de la boveda; ADR-128 a 130). Solo las lee quien recibe una propuesta, y
// solo las de lo que contrata: no se publican en la web. Como las generales, el texto NO se edita: un cambio es otra version.
//
// Solo servidor: el navegador recibe nombres y rutas, nunca el texto de los productos que no contrata.
import V1 from '@/data/particulares-v1.json';
import V2 from '@/data/particulares-v2.json';
import { jsonCanonico, sha256Hex } from './canonico';
import type { Lengua } from './condiciones';

export interface ClausulaParticular {
  id: string;
  parrafos: string[];
}

export interface Apartado {
  id: string;
  titulo: string;
  nota: string;
  clausulas: ClausulaParticular[];
}

interface TextoParticulares {
  titulo: string;
  apartados: Apartado[];
}

export interface Particulares {
  version: number;
  enVigor: string;
  texto: Record<Lengua, TextoParticulares>;
}

const VERSIONES: Record<number, Particulares> = {
  1: { version: 1, enVigor: '2026-12-24', texto: V1 },
  // La 08, por procesos (ADR-134): 8.1, 8.6, 8.9 y 8.10.
  2: { version: 2, enVigor: '2026-12-31', texto: V2 },
};

/** Las que lleva una propuesta nueva. */
export const PARTICULARES: Particulares = VERSIONES[2];

export function particularesVersion(version: number): Particulares | null {
  return Object.hasOwn(VERSIONES, version) ? VERSIONES[version] : null;
}

/** Los productos en el orden del catalogo: su apartado, si incluye mantenimiento y como se llama en la casilla. */
const CATALOGO = {
  auditoria: { apartado: '01', mantenimiento: false, es: 'Auditoría de procesos', ca: 'Auditoria de processos' },
  citas: { apartado: '02', mantenimiento: false, es: 'Citas', ca: 'Cites' },
  automatizaciones: { apartado: '03', mantenimiento: true, es: 'Automatizaciones', ca: 'Automatitzacions' },
  web_esencial: { apartado: '04', mantenimiento: true, es: 'Web Esencial', ca: 'Web Essencial' },
  tienda: { apartado: '05', mantenimiento: true, es: 'Tienda online', ca: 'Botiga en línia' },
  web_completa: { apartado: '06', mantenimiento: true, es: 'Web Completa', ca: 'Web Completa' },
  web_inmobiliaria: { apartado: '07', mantenimiento: true, es: 'Web Inmobiliaria', ca: 'Web Immobiliària' },
  gestion: { apartado: '08', mantenimiento: true, es: 'Programas de gestión a medida', ca: 'Programes de gestió a mida' },
  ia: { apartado: '09', mantenimiento: false, es: 'IA en tu empresa', ca: 'IA a la teva empresa' },
  mantenimiento: { apartado: 'mantenimiento', mantenimiento: false, es: 'Mantenimiento', ca: 'Manteniment' },
} as const;

export type Producto = keyof typeof CATALOGO;
export const PRODUCTOS = Object.keys(CATALOGO) as Producto[];

export function esProducto(v: unknown): v is Producto {
  return typeof v === 'string' && Object.hasOwn(CATALOGO, v);
}

/** Los productos cuyas condiciones se aplican: los contratados y, si alguno lo incluye, Mantenimiento. En orden y sin repetir. */
export function productosConApartado(productos: readonly Producto[]): Producto[] {
  const conMantenimiento = productos.some((p) => CATALOGO[p].mantenimiento);
  return PRODUCTOS.filter((p) => productos.includes(p) || (p === 'mantenimiento' && conMantenimiento));
}

/** Lo que lee ese cliente: las comunes siempre, y el apartado de cada producto. */
export function apartadosDe(productos: readonly Producto[], lengua: Lengua, p: Particulares = PARTICULARES): Apartado[] {
  return ['comunes', ...productosConApartado(productos).map((x) => CATALOGO[x].apartado)].map((id) => {
    const a = p.texto[lengua].apartados.find((x) => x.id === id);
    if (!a) throw new Error(`Las particulares v${p.version} (${lengua}) no tienen el apartado ${id}`);
    return a;
  });
}

/** «Web Completa y Mantenimiento», para la casilla. */
export function nombresDe(productos: readonly Producto[], lengua: Lengua): string {
  return new Intl.ListFormat(lengua, { type: 'conjunction' }).format(productosConApartado(productos).map((p) => CATALOGO[p][lengua]));
}

/** La huella de lo que se le enseno: solo los apartados de sus productos, en su lengua. */
export function huellaParticulares(productos: readonly Producto[], lengua: Lengua, p: Particulares = PARTICULARES): string {
  return sha256Hex(jsonCanonico({ version: p.version, enVigor: p.enVigor, lengua, titulo: p.texto[lengua].titulo, apartados: apartadosDe(productos, lengua, p) }));
}
