// La instantanea canonica de una propuesta, version 1 del esquema (ADR-091, hito 6.3).
//
// Los campos son las secciones de la plantilla del doc 24 de la boveda (24_Plantilla_Propuesta.md), cada una con
// el nombre que alli lleva entre corchetes. La pagina, el dialogo de confirmacion y el endpoint de aceptacion leen
// ESTE objeto, tal y como se guardo; nunca se recompone desde la plantilla.
//
// La validacion es estricta a proposito: una clave desconocida es un error (una errata no se pierde en silencio),
// los importes son enteros en centimos, y lo que pagan los hitos cuadra con lo que cuesta la puesta en marcha.
// Lo que falte por saber se escribe «Por confirmar» en el texto; nunca se rellena (regla 1 del doc 24).

import { CONDICIONES, huellaCondiciones, type Lengua } from './condiciones';
import { dniValido, nifSociedadValido, normalizarDocumento } from './identificacion';
import { esProducto, huellaParticulares, PARTICULARES, PRODUCTOS, type Producto } from './particulares';

export const SCHEMA_VERSION = 1;

export interface Concepto {
  concepto: string;
  importe_centimos: number;
  periodicidad: 'unico' | 'mensual';
}

export interface HitoDePago {
  hito: string;
  importe_centimos: number;
  cuando: string;
  /** Solo en el primero: la auditoria que ya pago y que se descuenta de la señal (`AAAA-MM-DD`; ADR-129, 6). */
  pagado_el?: string;
}

export interface TramoDeCalendario {
  tramo: string;
  depende_de: string;
  plazo: string;
}

/** Lo que se rellena a mano (el JSON que lee `scripts/propuesta.ts crear`). */
export interface ContenidoV1 {
  /** Que contrata: decide que condiciones particulares lee y acepta (ADR-129). */
  productos: Producto[];
  /** La portada: la frase que vende el resultado, con las palabras del cliente; no se inventa. */
  portada: { titular: string; subtitulo: string };
  partes: {
    cliente: { nombre: string; negocio: string };
    /** El NIF es obligatorio y se comprueba su control: el responsable de la aceptacion es una persona con NIF (ADR-091). */
    proveedor: { nombre: string; marca: string; nif: string };
  };
  situacion: { palabras_del_cliente: string[]; lo_que_funciona: string | null };
  solucion: { resumen: string; dia_a_dia: string[] };
  alcance: string[];
  entregables: string[];
  exclusiones: string[];
  dependencias: string[];
  calendario: TramoDeCalendario[];
  precio: { moneda: 'EUR'; conceptos: Concepto[] };
  impuestos: { precios_mas_iva: true; nota: string | null };
  pagos: { hitos: HitoDePago[]; notas: string[] };
  garantia: string | null;
  vigencia_dias: number;
  siguiente_paso: string;
  /**
   * La lengua en que esta escrita la propuesta, y con ella la pagina, el dialogo, el correo y el PDF (29/10). Si no
   * esta, castellano: asi las instantaneas de antes no cambian de hash.
   */
  idioma?: Lengua;
}

/** Lo que se guarda y se firma con el hash: el contenido mas lo que pone el script. */
export interface InstantaneaV1 extends Omit<ContenidoV1, 'vigencia_dias' | 'productos'> {
  schema_version: typeof SCHEMA_VERSION;
  referencia: string;
  version: number;
  fecha: string;
  vigencia: { dias: number; hasta: string };
  /**
   * Las condiciones con las que se envio: version y huella, en la lengua de la propuesta. Entran en el `offer_hash`. Falta en
   * las de antes del 24/12/2026 (asi no cambian de huella); todas las nuevas la llevan.
   */
  condiciones?: {
    generales: { version: number; huella: string };
    particulares: { version: number; huella: string };
    productos: Producto[];
  };
}

type Obj = Record<string, unknown>;

class ErrorDeContenido extends Error {}

function falla(ruta: string, que: string): never {
  throw new ErrorDeContenido(`${ruta}: ${que}`);
}

function objeto(v: unknown, ruta: string, claves: readonly string[], opcionales: readonly string[] = []): Obj {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) falla(ruta, 'tiene que ser un objeto');
  const o = v as Obj;
  for (const k of Object.keys(o)) if (!claves.includes(k) && !opcionales.includes(k)) falla(`${ruta}.${k}`, 'clave desconocida');
  for (const k of claves) if (!(k in o)) falla(`${ruta}.${k}`, 'falta');
  return o;
}

function texto(v: unknown, ruta: string): string {
  if (typeof v !== 'string') falla(ruta, 'tiene que ser texto');
  const s = v.normalize('NFC').trim();
  if (s === '') falla(ruta, 'esta vacio (si falta el dato, «Por confirmar»)');
  if (s.includes('[FALTA')) falla(ruta, `queda por rellenar: ${s}`);
  return s;
}

function textoONulo(v: unknown, ruta: string): string | null {
  return v === null ? null : texto(v, ruta);
}

function lista<T>(v: unknown, ruta: string, cada: (x: unknown, r: string) => T, minimo = 1): T[] {
  if (!Array.isArray(v)) falla(ruta, 'tiene que ser una lista');
  if (v.length < minimo) falla(ruta, `necesita al menos ${minimo} elemento(s)`);
  return v.map((x, i) => cada(x, `${ruta}[${i}]`));
}

function centimos(v: unknown, ruta: string): number {
  if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0) {
    falla(ruta, 'tiene que ser un entero de centimos, sin decimales (150 € = 15000)');
  }
  return v;
}

function concepto(v: unknown, ruta: string): Concepto {
  const o = objeto(v, ruta, ['concepto', 'importe_centimos', 'periodicidad']);
  if (o.periodicidad !== 'unico' && o.periodicidad !== 'mensual') falla(`${ruta}.periodicidad`, "'unico' o 'mensual'");
  return {
    concepto: texto(o.concepto, `${ruta}.concepto`),
    importe_centimos: centimos(o.importe_centimos, `${ruta}.importe_centimos`),
    periodicidad: o.periodicidad,
  };
}

function fecha(v: unknown, ruta: string): string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v) {
    falla(ruta, 'tiene que ser una fecha AAAA-MM-DD');
  }
  return v;
}

function producto(v: unknown, ruta: string): Producto {
  if (!esProducto(v)) falla(ruta, `tiene que ser uno de: ${PRODUCTOS.join(', ')}`);
  return v;
}

function hitoDePago(v: unknown, ruta: string): HitoDePago {
  const o = objeto(v, ruta, ['hito', 'importe_centimos', 'cuando'], ['pagado_el']);
  return {
    hito: texto(o.hito, `${ruta}.hito`),
    importe_centimos: centimos(o.importe_centimos, `${ruta}.importe_centimos`),
    cuando: texto(o.cuando, `${ruta}.cuando`),
    ...('pagado_el' in o ? { pagado_el: fecha(o.pagado_el, `${ruta}.pagado_el`) } : {}),
  };
}

function tramo(v: unknown, ruta: string): TramoDeCalendario {
  const o = objeto(v, ruta, ['tramo', 'depende_de', 'plazo']);
  return {
    tramo: texto(o.tramo, `${ruta}.tramo`),
    depende_de: texto(o.depende_de, `${ruta}.depende_de`),
    plazo: texto(o.plazo, `${ruta}.plazo`),
  };
}

const textos = (v: unknown, r: string, minimo = 1) => lista(v, r, texto, minimo);

/** DNI/NIE (autonomo) o NIF de sociedad, normalizado y con su control comprobado. */
function nifProveedor(v: unknown): string {
  const nif = normalizarDocumento(texto(v, '$.partes.proveedor.nif'));
  if (!dniValido(nif) && !nifSociedadValido(nif)) falla('$.partes.proveedor.nif', `${nif} no es un NIF valido (la letra o el control no cuadran)`);
  return nif;
}

/** La señal de ADR-061: el 10 % de la puesta en marcha (redondeado al centimo), con un minimo de 150 €. */
export const SENAL_MINIMA_CENTIMOS = 15000;
/** Lo que cuesta la auditoria (clausula 1.2), y lo que se descuenta de la señal. */
export const AUDITORIA_CENTIMOS = 15000;
export function senalEsperada(puestaEnMarchaCentimos: number): number {
  return Math.max(Math.round(puestaEnMarchaCentimos / 10), SENAL_MINIMA_CENTIMOS);
}

export interface OpcionesValidacion {
  /** Saltarse a proposito la regla de la señal; el motivo queda en el evento de la version. */
  senalDistinta?: string;
}

/** Valida y normaliza el JSON rellenado. Lanza con la ruta exacta del primer fallo. */
export function validarContenido(entrada: unknown, opciones: OpcionesValidacion = {}): ContenidoV1 {
  const o = objeto(entrada, '$', [
    'productos',
    'portada', 'partes', 'situacion', 'solucion', 'alcance', 'entregables', 'exclusiones', 'dependencias',
    'calendario', 'precio', 'impuestos', 'pagos', 'garantia', 'vigencia_dias', 'siguiente_paso',
  ], ['idioma']);
  if ('idioma' in o && o.idioma !== 'es' && o.idioma !== 'ca') falla('$.idioma', "'es' o 'ca'");

  const portada = objeto(o.portada, '$.portada', ['titular', 'subtitulo']);
  const partes = objeto(o.partes, '$.partes', ['cliente', 'proveedor']);
  const cliente = objeto(partes.cliente, '$.partes.cliente', ['nombre', 'negocio']);
  const proveedor = objeto(partes.proveedor, '$.partes.proveedor', ['nombre', 'marca', 'nif']);
  const situacion = objeto(o.situacion, '$.situacion', ['palabras_del_cliente', 'lo_que_funciona']);
  const solucion = objeto(o.solucion, '$.solucion', ['resumen', 'dia_a_dia']);
  const precio = objeto(o.precio, '$.precio', ['moneda', 'conceptos']);
  if (precio.moneda !== 'EUR') falla('$.precio.moneda', "solo 'EUR'");
  const impuestos = objeto(o.impuestos, '$.impuestos', ['precios_mas_iva', 'nota']);
  if (impuestos.precios_mas_iva !== true) falla('$.impuestos.precios_mas_iva', 'todos los precios son + IVA (ADR-088)');
  const pagos = objeto(o.pagos, '$.pagos', ['hitos', 'notas']);

  if (typeof o.vigencia_dias !== 'number' || !Number.isSafeInteger(o.vigencia_dias) || o.vigencia_dias < 1 || o.vigencia_dias > 365) {
    falla('$.vigencia_dias', 'dias enteros entre 1 y 365 (el doc 24 fija 30)');
  }

  const productos = lista(o.productos, '$.productos', producto);
  if (new Set(productos).size !== productos.length) falla('$.productos', 'hay alguno repetido');

  const contenido: ContenidoV1 = {
    productos,
    portada: { titular: texto(portada.titular, '$.portada.titular'), subtitulo: texto(portada.subtitulo, '$.portada.subtitulo') },
    partes: {
      cliente: { nombre: texto(cliente.nombre, '$.partes.cliente.nombre'), negocio: texto(cliente.negocio, '$.partes.cliente.negocio') },
      proveedor: {
        nombre: texto(proveedor.nombre, '$.partes.proveedor.nombre'),
        marca: texto(proveedor.marca, '$.partes.proveedor.marca'),
        nif: nifProveedor(proveedor.nif),
      },
    },
    situacion: {
      palabras_del_cliente: textos(situacion.palabras_del_cliente, '$.situacion.palabras_del_cliente'),
      lo_que_funciona: textoONulo(situacion.lo_que_funciona, '$.situacion.lo_que_funciona'),
    },
    solucion: { resumen: texto(solucion.resumen, '$.solucion.resumen'), dia_a_dia: textos(solucion.dia_a_dia, '$.solucion.dia_a_dia') },
    alcance: textos(o.alcance, '$.alcance'),
    entregables: textos(o.entregables, '$.entregables'),
    exclusiones: textos(o.exclusiones, '$.exclusiones'),
    dependencias: textos(o.dependencias, '$.dependencias'),
    calendario: lista(o.calendario, '$.calendario', tramo),
    precio: { moneda: 'EUR', conceptos: lista(precio.conceptos, '$.precio.conceptos', concepto) },
    impuestos: { precios_mas_iva: true, nota: textoONulo(impuestos.nota, '$.impuestos.nota') },
    pagos: { hitos: lista(pagos.hitos, '$.pagos.hitos', hitoDePago, 0), notas: textos(pagos.notas, '$.pagos.notas', 0) },
    garantia: textoONulo(o.garantia, '$.garantia'),
    vigencia_dias: o.vigencia_dias,
    siguiente_paso: texto(o.siguiente_paso, '$.siguiente_paso'),
    ...('idioma' in o ? { idioma: o.idioma as Lengua } : {}),
  };

  // Lo que se paga por hitos es la puesta en marcha entera: ni un centimo mas ni uno menos.
  const unico = contenido.precio.conceptos.filter((c) => c.periodicidad === 'unico').reduce((s, c) => s + c.importe_centimos, 0);
  const porHitos = contenido.pagos.hitos.reduce((s, h) => s + h.importe_centimos, 0);
  if (unico !== porHitos) {
    falla('$.pagos.hitos', `suman ${porHitos} centimos y los conceptos de pago unico, ${unico}`);
  }

  // Solo cuota mensual (el Acompañamiento de IA, un plan): sin hitos, porque no hay nada que entregar por partes.
  if (unico === 0) {
    if (contenido.pagos.hitos.length) falla('$.pagos.hitos', 'sin ningun pago unico no puede haber hitos: dejalo vacio');
    if (!contenido.precio.conceptos.some((c) => c.importe_centimos > 0)) falla('$.precio.conceptos', 'no hay nada que cobrar');
  }

  // La auditoria ya pagada va la primera, entera, y se descuenta de la señal (ADR-061 y ADR-129, 6).
  const [primero, ...resto] = contenido.pagos.hitos;
  if (resto.some((h) => h.pagado_el)) falla('$.pagos.hitos', 'solo el primero (la auditoria) puede estar ya pagado');
  const auditoria = primero?.pagado_el ? primero.importe_centimos : 0;
  if (auditoria && auditoria !== AUDITORIA_CENTIMOS) falla('$.pagos.hitos[0].importe_centimos', `la auditoria son ${AUDITORIA_CENTIMOS} centimos`);
  if (auditoria && productos.includes('auditoria')) falla('$.productos', 'la auditoria ya esta pagada: no se contrata otra vez');

  // El primer pago es la señal (ADR-061), salvo que se diga a proposito lo contrario y por que. Si la auditoria ya la cubre
  // entera, no hay paso de señal: lo siguiente es la primera cuota.
  const i = auditoria ? 1 : 0;
  const esperada = senalEsperada(unico) - auditoria;
  if (unico > 0 && esperada > 0 && !opciones.senalDistinta?.trim()) {
    const primera = contenido.pagos.hitos[i]?.importe_centimos;
    if (primera !== esperada) {
      falla(
        `$.pagos.hitos[${i}].importe_centimos`,
        `la señal es el 10 % de la puesta en marcha con un minimo de 150 € (ADR-061)${auditoria ? ', menos la auditoria' : ''}: ${esperada} centimos, no ${primera}. ` +
          'Para saltarse la regla a proposito: --senal-distinta "<motivo>"',
      );
    }
  }
  return contenido;
}

/** Suma `dias` a una fecha `AAAA-MM-DD`, sin husos horarios por medio. */
export function sumarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** La fecha de hoy en Lloret (Europe/Madrid), `AAAA-MM-DD`. */
export function hoyEnMadrid(ahora = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(ahora);
}

export function construirInstantanea(
  contenido: ContenidoV1,
  meta: { referencia: string; version: number; fecha: string },
): InstantaneaV1 {
  const { vigencia_dias, productos, ...resto } = contenido;
  const l = contenido.idioma ?? 'es';
  return {
    schema_version: SCHEMA_VERSION,
    referencia: meta.referencia,
    version: meta.version,
    fecha: meta.fecha,
    vigencia: { dias: vigencia_dias, hasta: sumarDias(meta.fecha, vigencia_dias) },
    condiciones: {
      generales: { version: CONDICIONES.version, huella: huellaCondiciones(l) },
      particulares: { version: PARTICULARES.version, huella: huellaParticulares(productos, l) },
      productos,
    },
    ...resto,
  };
}
