import { describe, expect, test } from 'bun:test';
import { GLOSARIO, GRUPOS, IDIOMAS_GLOSARIO, descripcionTermino, rutaIndiceGlosario, rutaTermino, terminoPorId } from './glosario';
import { textoLlms } from './llms';
import { PAGINAS } from './paginas';
import { SERVICIOS } from './servicios';

// Plan de paginas, fase 4: el glosario (PRD 7, W7). La lista de los 15 la aprobo Ruben el 18/12.
describe('glosario (fase 4)', () => {
  test('los 15 términos aprobados, en es y ca, con su índice, en el sitemap y en llms.txt; sin inglés', () => {
    expect(GLOSARIO).toHaveLength(15);
    const rutas = PAGINAS.filter((p) => p.seccion === 'glosario').flatMap((p) => Object.values(p.rutas));
    expect(rutas).toHaveLength(32);
    for (const l of IDIOMAS_GLOSARIO) {
      expect(rutas).toContain(rutaIndiceGlosario(l));
      for (const t of GLOSARIO) expect(rutas).toContain(rutaTermino(t, l));
    }
    expect(rutas.some((r) => r.startsWith('/en/'))).toBe(false);
    for (const l of IDIOMAS_GLOSARIO) expect(new Set(GLOSARIO.map((t) => t.slug[l])).size).toBe(15);
    expect(textoLlms()).toContain(rutaTermino(GLOSARIO[0], 'es'));
  });

  test('cada término enlaza a uno o más servicios que existen y a dos términos más, distintos de él', () => {
    for (const t of GLOSARIO) {
      expect(t.servicios.length).toBeGreaterThanOrEqual(1);
      for (const id of t.servicios) expect(SERVICIOS.some((s) => s.id === id)).toBe(true);
      expect(new Set(t.relacionados).size).toBe(2);
      for (const id of t.relacionados) {
        expect(id).not.toBe(t.id);
        expect(terminoPorId(id)).toBeDefined();
      }
    }
  });

  test('ningún término se queda sin que otro le enlace, y cada grupo del índice tiene términos', () => {
    const enlazados = new Set(GLOSARIO.flatMap((t) => t.relacionados));
    for (const t of GLOSARIO) expect(enlazados.has(t.id)).toBe(true);
    for (const g of GRUPOS) expect(GLOSARIO.some((t) => t.grupo === g)).toBe(true);
  });

  test('lo legal y lo fiscal lleva su fuente oficial con fecha de consulta', () => {
    const legal = /Real Decreto|Reial decret|RGPD|BOE|artículo|article|Agencia Tributaria|Agència Tributària/;
    for (const t of GLOSARIO) {
      const texto = IDIOMAS_GLOSARIO.map((l) => JSON.stringify(t.textos[l])).join(' ');
      if (!legal.test(texto)) continue;
      expect(t.fuentes?.length ?? 0).toBeGreaterThan(0);
      for (const f of t.fuentes!) {
        expect(f.url).toMatch(/^https:\/\/(www\.boe\.es|sede\.agenciatributaria\.gob\.es|www\.aepd\.es)\//);
        expect(f.consultada).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
    // Verifactu dice lo mismo que TesS (PR #74): el plazo de hoy y la factura electronica aparte.
    const v = terminoPorId('verifactu')!.textos.es;
    expect(JSON.stringify(v)).toMatch(/6 de octubre de 2028/);
    expect(JSON.stringify(v)).toMatch(/que un PDF no cumple/);
  });

  test('la plantilla de artículo: título «qué es», ejemplo con «Imagina» y descripción que cabe', () => {
    for (const t of GLOSARIO) {
      expect(t.textos.es.titulo).toMatch(/: qué (es|son)/);
      expect(t.textos.ca.titulo).toMatch(/: què (és|són)/);
      for (const l of IDIOMAS_GLOSARIO) {
        expect(t.textos[l].ejemplo).toMatch(/^Imagina /);
        expect(t.textos[l].apartados.length).toBeGreaterThanOrEqual(2);
        for (const a of t.textos[l].apartados) expect(a.q).toMatch(/\?$/);
        expect(descripcionTermino(t, l).length).toBeLessThanOrEqual(158);
      }
    }
  });
});
