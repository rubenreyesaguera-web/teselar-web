import { describe, expect, test } from 'bun:test';
import V2 from '@/data/condiciones-v2.json';
import P1 from '@/data/particulares-v1.json';
import P2 from '@/data/particulares-v2.json';
import { PARTICULARES, particularesVersion } from './particulares';

// Los textos de las condiciones que todavia no usa ninguna pagina (ADR-129 y ADR-130). El castellano sale del doc 47 de la
// boveda con `scripts/condiciones-doc47.py` del repo raiz; aqui se comprueba que el catalan dice lo mismo en numeros y forma.
const cifras = (s: string) => (s.match(/\d+(?:[.,:]\d+)*/g) ?? []).sort();

describe('condiciones particulares v1 y v2 y generales v2', () => {
  for (const [v, P] of [[1, P1], [2, P2]] as const) test(`particulares v${v}: 11 apartados y 100 cláusulas, las mismas y con las mismas cifras en las dos lenguas`, () => {
    const { es, ca } = P;
    expect(es.apartados).toHaveLength(11);
    expect(es.apartados.flatMap((a) => a.clausulas)).toHaveLength(100);
    expect(ca.apartados.map((a) => [a.id, a.clausulas.map((c) => [c.id, c.parrafos.length])])).toEqual(
      es.apartados.map((a) => [a.id, a.clausulas.map((c) => [c.id, c.parrafos.length])]),
    );
    es.apartados.forEach((a, i) => {
      expect(cifras(ca.apartados[i].nota)).toEqual(cifras(a.nota));
      a.clausulas.forEach((c, j) => {
        expect([c.id, cifras(ca.apartados[i].clausulas[j].parrafos.join(' '))]).toEqual([c.id, cifras(c.parrafos.join(' '))]);
      });
    });
  });

  test('generales v2: 15 cláusulas y el anexo de 10, con los mismos puntos y cifras en las dos lenguas', () => {
    const { es, ca } = V2;
    expect(es.clausulas).toHaveLength(15);
    expect(es.anexo.puntos).toHaveLength(10);
    const todo = (t: typeof es) => [...t.clausulas, t.anexo].map((c) => c.puntos.map(cifras));
    expect(todo(ca)).toEqual(todo(es));
  });

  test('la v2 solo cambia la 08, la v1 se conserva y la nueva es la que lleva una propuesta nueva (ADR-129 y 134)', () => {
    for (const l of ['es', 'ca'] as const) {
      const cambian = P1[l].apartados.flatMap((a, i) => a.clausulas.filter((c, j) => JSON.stringify(c) !== JSON.stringify(P2[l].apartados[i].clausulas[j])).map((c) => c.id));
      expect(cambian).toEqual(['8.1', '8.6', '8.9', '8.10']);
    }
    expect(particularesVersion(1)!.texto).toEqual(P1);
    expect(PARTICULARES.version).toBe(2);
    expect(JSON.stringify(P2.es.apartados[8])).not.toMatch(/\bpiezas?\b/);
  });

  test('sin notas internas y en NFC', () => {
    const todo = JSON.stringify([P1, P2, V2]);
    expect(todo).not.toMatch(/ADR-|Sale de|⏎|¶|\[FALTA|\*\*/);
    expect(todo.normalize('NFC')).toBe(todo);
  });
});
