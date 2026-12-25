import { describe, expect, test } from 'bun:test';
import { NEGOCIOS, SITIOS, type Textos } from './tipos';
import { htmlLista } from './vista';
import { es } from './es';
import { ca } from './ca';
import { en } from './en';

const T: Record<string, Textos> = { es, ca, en };

describe('seccion del cerebro (ADR-126, 25/12)', () => {
  for (const [lng, t] of Object.entries(T)) {
    test(`${lng}: cada linea del documento tiene su cifra o su texto, y el total sale de las cuentas`, () => {
      for (const n of NEGOCIOS) {
        const d = t.negocios[n.id];
        const cifras = n.lineas(n.precio[0]);
        expect(d.documento.length).toBe(cifras.length);
        expect(n.fuentes.length).toBe(cifras.length);
        d.documento.forEach(([, texto], i) => expect(cifras[i] !== null || Boolean(texto)).toBe(true));
        expect(n.mes[1] + n.mes[2]).toBe(n.mes[0]);
      }
    });
    test(`${lng}: a un particular se le da el precio con el IVA incluido; a un negocio, sin el`, () => {
      const total = (id: keyof Textos['negocios']) => t.negocios[id].documento.at(-1)![1] ?? '';
      for (const id of ['reformas', 'peluqueria'] as const) expect(total(id)).toMatch(/incluido|inclòs|included/);
      for (const id of ['instalaciones', 'taller', 'gestoria'] as const) expect(total(id)).toMatch(/\+ (IVA|VAT)/);
    });
    test(`${lng}: cinco preguntas, sin huecos sin rellenar, y cada ficha conecta con otras`, () => {
      for (const n of NEGOCIOS) {
        const h = htmlLista(t, t.negocios[n.id], n.mes[2]);
        expect(h.match(/<li>/g)?.length).toBe(5);
        expect(h).not.toMatch(/undefined|null|NaN|\[object/);
      }
      for (const s of SITIOS) expect(Object.keys(t.une[s]).length).toBeGreaterThan(1);
    });
  }
  test('las cifras escritas a mano son las mismas en los tres idiomas', () => {
    const cifras = (t: Textos) => NEGOCIOS.map((n) => t.negocios[n.id].otrosPrecios.map((x) => x.replace(/, 1 h/, '').replace(/\D/g, '')));
    expect(cifras(ca)).toEqual(cifras(es));
    expect(cifras(en)).toEqual(cifras(es));
  });
});
