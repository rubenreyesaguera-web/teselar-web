// Las plantillas que se copian para una propuesta de verdad (doc 24 de la boveda): el ejemplo de citas y la auditoria, siempre igual.
import { describe, expect, test } from 'bun:test';
import { validarContenido } from '../src/lib/propuestas/instantanea';
import ca from './propuesta.auditoria.ca.json';
import es from './propuesta.auditoria.es.json';
import ejemplo from './propuesta.ejemplo.json';

const rellenar = (x: unknown) => JSON.parse(JSON.stringify(x).replace(/\[FALTA[^\]]*\]/g, 'Relleno'));

describe('plantillas de propuesta', () => {
  test('el ejemplo de citas es válido, con los precios de hoy', () => {
    const c = validarContenido(ejemplo);
    expect(c.precio.conceptos.map((x) => x.importe_centimos)).toEqual([45000, 5900]);
  });

  test('la auditoría no se publica con huecos, y rellena es válida en las dos lenguas', () => {
    for (const x of [es, ca]) {
      expect(() => validarContenido(x)).toThrow('queda por rellenar');
      expect(validarContenido(rellenar(x)).productos).toEqual(['auditoria']);
    }
  });
});
