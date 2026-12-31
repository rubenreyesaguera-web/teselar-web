import { readFileSync } from 'node:fs';
import { expect, test } from 'bun:test';
import { dictionaries } from '../i18n/dictionaries';
import { GLOSARIO } from './glosario';
import { GREMIOS, precioExplicado } from './gremios';
import { textoLlms } from './llms';
import { PRECIO_PROCESOS, PROCESOS, euros } from './procesos';

const LNG = ['es', 'ca', 'en'] as const;
const TESS = readFileSync(new URL('../app/api/chat/route.ts', import.meta.url), 'utf8');

test('nueve procesos en tres grupos, con hasta donde llega cada uno, en los tres idiomas (ADR-134)', () => {
  for (const lng of LNG) {
    expect(PROCESOS[lng].grupos.map((g) => g.procesos.length)).toEqual([2, 4, 3]);
    for (const p of PROCESOS[lng].grupos.flatMap((g) => g.procesos)) for (const v of Object.values(p)) expect(v.length).toBeGreaterThan(5);
  }
});

test('la tabla de precios empieza en tres y es la misma en TesS y en llms.txt (ADR-134)', () => {
  expect(PRECIO_PROCESOS).toEqual({ 3: 5900, 4: 7570, 5: 9245, 6: 10915, 7: 12590, 8: 14260, 9: 15930 });
  for (const n of Object.values(PRECIO_PROCESOS)) for (const t of [TESS, textoLlms()]) expect(t).toContain(euros(n, 'es').replace(' ', ''));
  for (const lng of LNG) for (const n of [5900, 15930]) expect(dictionaries[lng].services.s8.paso_corto).toContain(euros(n, lng).replace(' ', ''));
});

test('no queda nada de las tres piezas de gestion', () => {
  const todo = JSON.stringify([GREMIOS, GLOSARIO, LNG.map((l) => [dictionaries[l].services, precioExplicado('gestion', l)])]) + TESS + textoLlms();
  expect(todo).not.toMatch(/tres piezas (que se combinan|: clientes)|tres peces que|Three modules|three pieces \(|(por|per) pie[zc]|per peça|pieza de (facturación|técnicos|clientes|gestión)|peça de (facturació|tècnics|clients)|dos juntas|dues juntes/i);
});

test('la web no manda a nadie a un programa de fuera; como mucho, a una automatizacion (Ruben, 31/12)', () => {
  const web = JSON.stringify([GREMIOS, GLOSARIO, dictionaries]) + textoLlms();
  expect(web).not.toMatch(/igual te basta|los hay buenos|n’hi ha de bons|quédate con ella|queda-te’l|keep it: I will|te basta con WordPress|WordPress (te sirve|et serveix|will do the job|is enough)/);
  expect(TESS).toContain('REGLA DE NO MANDAR FUERA');
  expect(TESS).not.toContain('WordPress le puede servir');
});

test('siempre se dice que son hasta nueve, combinados como quiera el cliente, y no un paquete de tres (Ruben, 31/12)', () => {
  const dice = { es: /hasta nueve procesos, combinados como quieras/i, ca: /fins a nou processos, combinats com vulguis/i, en: /up to nine processes, combined however you like/i };
  for (const lng of LNG) for (const t of [dictionaries[lng].services.s8.paso_corto, PROCESOS[lng].intro, precioExplicado('gestion', lng)!]) expect(t).toMatch(dice[lng]);
  for (const g of GREMIOS) for (const lng of g.idiomas) { const p = g.textos[lng]!.precios?.gestion; if (p) expect(p).toMatch(dice[lng]); }
  expect(TESS).toContain('NUNCA lo cuentes como un paquete de tres');
});
