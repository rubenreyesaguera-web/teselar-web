import { describe, expect, test } from 'bun:test';
import { PDFDocument } from 'pdf-lib';
import ejemplo from '../../../scripts/propuesta.ejemplo.json';
import { textoAcuse } from './aviso';
import { hashOferta } from './canonico';
import { LENGUAS } from './condiciones';
import { contratoDe } from './contrato';
import { construirInstantanea, validarContenido } from './instantanea';
import { lineaDePago, primerPago } from './pagos';
import { apartadosDe, huellaParticulares, nombresDe, PARTICULARES, PRODUCTOS, productosConApartado, type Producto } from './particulares';
import { aWinAnsi, generarPdf } from './pdf';
import { TEXTOS } from './textos';

const META = { referencia: 'P-2026-001', version: 1, fecha: '2027-01-10' };
type Entrada = Record<string, unknown> & typeof ejemplo;
const con = (cambios: object): Entrada => ({ ...structuredClone(ejemplo), ...cambios }) as Entrada;
const unico = (c: number) => ({ moneda: 'EUR', conceptos: [{ concepto: 'Proyecto', importe_centimos: c, periodicidad: 'unico' }] });
const hito = (h: string, c: number, pagado_el?: string) => ({ hito: h, importe_centimos: c, cuando: h, ...(pagado_el ? { pagado_el } : {}) });

describe('qué particulares lleva cada producto (ADR-129)', () => {
  test('las comunes siempre, el suyo, y Mantenimiento solo donde va incluido', () => {
    const ids = (p: Producto) => apartadosDe([p], 'es').map((a) => a.id);
    expect(Object.fromEntries(PRODUCTOS.map((p) => [p, ids(p)]))).toEqual({
      auditoria: ['comunes', '01'],
      citas: ['comunes', '02'],
      automatizaciones: ['comunes', '03', 'mantenimiento'],
      web_esencial: ['comunes', '04', 'mantenimiento'],
      tienda: ['comunes', '05', 'mantenimiento'],
      web_completa: ['comunes', '06', 'mantenimiento'],
      web_inmobiliaria: ['comunes', '07', 'mantenimiento'],
      gestion: ['comunes', '08', 'mantenimiento'],
      ia: ['comunes', '09'],
      mantenimiento: ['comunes', 'mantenimiento'],
    });
  });

  test('en las combinadas no se repite ninguno y salen en el orden del catálogo', () => {
    expect(productosConApartado(['gestion', 'web_completa'])).toEqual(['web_completa', 'gestion', 'mantenimiento']);
    expect(apartadosDe(['gestion', 'web_completa'], 'ca').map((a) => a.id)).toEqual(['comunes', '06', '08', 'mantenimiento']);
  });

  test('la casilla las nombra, en las dos lenguas', () => {
    expect(nombresDe(['citas'], 'es')).toBe('Citas');
    expect(nombresDe(['web_completa'], 'es')).toBe('Web Completa y Mantenimiento');
    expect(nombresDe(['citas', 'ia'], 'es')).toBe('Citas e IA en tu empresa');
    expect(nombresDe(['web_completa', 'gestion'], 'ca')).toBe('Web Completa, Programes de gestió a mida i Manteniment');
  });
});

test('en catalán, la casilla lleva apóstrofo ante vocal', () => {
  const casilla = (p: Producto) => TEXTOS.ca.casillaCondiciones(2, nombresDe([p], 'ca'), 1).map((x) => (typeof x === 'string' ? x : x.t)).join('');
  expect(casilla('auditoria')).toContain('particulars d’Auditoria de processos (versió 1).');
  expect(casilla('citas')).toContain('particulars de Cites (versió 1).');
});

describe('la propuesta queda atada a sus condiciones', () => {
  const p = construirInstantanea(validarContenido(con({ productos: ['web_completa'] })), META);

  test('versión, huella y productos van en la instantánea y cambian su huella', () => {
    expect(p.condiciones?.generales.version).toBe(2);
    expect(p.condiciones?.particulares).toEqual({ version: 1, huella: huellaParticulares(['web_completa'], 'es') });
    expect('productos' in p).toBe(false);
    const otra = construirInstantanea(validarContenido(con({ productos: ['web_esencial'] })), META);
    expect(hashOferta(otra)).not.toBe(hashOferta(p));
  });

  test('sin productos, repetidos o desconocidos no se publica', () => {
    const { productos: _p, ...sin } = structuredClone(ejemplo);
    expect(() => validarContenido(sin)).toThrow('$.productos: falta');
    expect(() => validarContenido(con({ productos: [] }))).toThrow('$.productos');
    expect(() => validarContenido(con({ productos: ['citas', 'citas'] }))).toThrow('repetido');
    expect(() => validarContenido(con({ productos: ['web'] }))).toThrow('$.productos[0]');
  });

  test('si alguien edita el texto de una versión usada, falla en vez de enseñar otra cosa', () => {
    const rota = structuredClone(p);
    rota.condiciones!.particulares.huella = 'a'.repeat(64);
    expect(() => contratoDe(rota)).toThrow('ha cambiado');
    const { condiciones: _c, ...vieja } = p;
    expect(contratoDe(vieja)).toBeNull();
  });
});

describe('la auditoría ya pagada (ADR-129, 6)', () => {
  const grande = { productos: ['gestion'], precio: unico(590000) };
  const cuotas = [1, 2, 3, 4].map((n) => hito(`Cuota ${n}`, 132750));

  test('señal mayor: la auditoría, lo que falta de la señal y las cuotas suman el precio entero', () => {
    const c = validarContenido(con({ ...grande, pagos: { hitos: [hito('Auditoría', 15000, '2027-01-04'), hito('Señal', 44000), ...cuotas], notas: [] } }));
    const p = construirInstantanea(c, META);
    expect(primerPago(p)).toMatchObject({ hito: 'Señal', importe_centimos: 44000 });
    expect(lineaDePago(p.pagos.hitos[0], 'es')).toBe('Auditoría: 150\u00a0€ + IVA — Auditoría (Ya pagado el 4 de enero de 2027)');
  });

  test('señal de 150 €: no hay paso de señal ni nada que pagar al aceptar, y el correo lo dice', () => {
    const c = validarContenido(con({ productos: ['web_esencial'], precio: unico(99000), pagos: { hitos: [hito('Auditoría', 15000, '2027-01-04'), hito('Cuota 1', 42000), hito('Cuota 2', 42000)], notas: [] } }));
    const p = construirInstantanea(c, META);
    expect(primerPago(p)).toBeNull();
    const j = { referencia: 'P-2026-001', version: 1, offer_hash: 'f'.repeat(64), accepted_at: '2027-01-12T09:15:00.000Z' };
    const quien = { nombre: 'Persona de Prueba', dni: '12345678Z', correo: 'p@example.com', tipo: 'autonomo' as const, razon_social: null, nif_sociedad: null, domicilio: 'Carrer 1', cargo: null };
    expect(textoAcuse(j, quien, 'es', 'neondb', p).texto).toContain('Con la auditoría ya tienes pagada la señal: no tienes que pagar nada para empezar. Si ves algún error');
    expect(textoAcuse(j, quien, 'es', 'neondb', p).texto).not.toContain('primer pago');
  });

  test('lo que no cuadra no se publica', () => {
    const falla = (hitos: object[], extra: object = {}) => () => validarContenido(con({ ...grande, ...extra, pagos: { hitos, notas: [] } }));
    expect(falla([hito('Auditoría', 15000, '2027-01-04'), hito('Señal', 59000), hito('Resto', 516000)])).toThrow('menos la auditoria: 44000');
    expect(falla([hito('Auditoría', 10000, '2027-01-04'), hito('Señal', 49000), hito('Resto', 531000)])).toThrow('la auditoria son 15000');
    expect(falla([hito('Señal', 59000), hito('Resto', 531000, '2027-01-04')])).toThrow('solo el primero');
    expect(falla([hito('Auditoría', 15000, '4/1/2027'), hito('Señal', 44000), ...cuotas])).toThrow('AAAA-MM-DD');
    expect(falla([hito('Auditoría', 15000, '2027-01-04'), hito('Señal', 44000), ...cuotas], { productos: ['auditoria', 'gestion'] })).toThrow('no se contrata otra vez');
  });
});

test('solo cuota mensual: sin hitos, y el primer pago es la cuota', () => {
  const c = validarContenido(con({ productos: ['ia'], precio: { moneda: 'EUR', conceptos: [{ concepto: 'Acompañamiento de IA', importe_centimos: 15000, periodicidad: 'mensual' }] }, pagos: { hitos: [], notas: [] } }));
  expect(primerPago(construirInstantanea(c, META))).toEqual({ hito: 'Acompañamiento de IA', importe_centimos: 15000, mensual: true });
});

describe('el PDF lleva las particulares enteras', () => {
  test('todo su texto se puede escribir con Helvetica sin cambiar nada', () => {
    for (const l of LENGUAS) {
      const todo = JSON.stringify(PARTICULARES.texto[l]);
      expect(aWinAnsi(todo)).toBe(todo);
    }
  });

  test('más productos, más páginas', async () => {
    const paginas = async (productos: Producto[]) => {
      const p = construirInstantanea(validarContenido(con({ productos })), META);
      const j = { referencia: 'P-2026-001', version: 1, offer_hash: hashOferta(p), accepted_at: '2027-01-12T09:15:00.000Z' };
      const quien = { nombre: 'Persona de Prueba', dni: '12345678Z', correo: 'p@example.com', tipo: 'autonomo' as const, razon_social: null, nif_sociedad: null, domicilio: 'Carrer 1', cargo: null };
      return (await PDFDocument.load(await generarPdf({ instantanea: p, justificante: j, quien, lengua: 'es', domicilioProveedor: 'Lloret' }))).getPageCount();
    };
    expect(await paginas(['web_completa', 'gestion'])).toBeGreaterThan(await paginas(['auditoria']));
  });
});
