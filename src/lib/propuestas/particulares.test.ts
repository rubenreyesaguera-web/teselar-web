import { describe, expect, test } from 'bun:test';
import V2 from '@/data/condiciones-v2.json';
import P1 from '@/data/particulares-v1.json';

// Los textos de las condiciones que todavia no usa ninguna pagina (ADR-129 y ADR-130). El castellano sale del doc 47 de la
// boveda con `scripts/condiciones-doc47.py` del repo raiz; aqui se comprueba que el catalan dice lo mismo en numeros y forma.
const cifras = (s: string) => (s.match(/\d+(?:[.,:]\d+)*/g) ?? []).sort();

describe('condiciones particulares v1 y generales v2', () => {
  test('particulares: 11 apartados y 100 cláusulas, las mismas y con las mismas cifras en las dos lenguas', () => {
    const { es, ca } = P1;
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

  test('sin notas internas y en NFC', () => {
    const todo = JSON.stringify([P1, V2]);
    expect(todo).not.toMatch(/ADR-|Sale de|⏎|¶|\[FALTA|\*\*/);
    expect(todo.normalize('NFC')).toBe(todo);
  });
});
