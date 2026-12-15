import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { dictionaries } from '../i18n/dictionaries';
import { TEXTOS } from '../data/cuandoAlgoFalla';

// Fase 1 del plan de paginas, tramo 1 (ADR-126, addenda del 15/12): bloque de cierre, barra del movil comun y pie traducido.
const LNGS = ['es', 'ca', 'en'] as const;
const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8');
const PORTADA = leer('../app/[lng]/page.tsx');
const GRACIAS = leer('../app/[lng]/gracias/page.tsx');
const RECURSO = leer('../app/[lng]/recursos/cuando-algo-falla/page.tsx');
const DEMO = leer('../components/demo/DemoGestion.tsx');

describe('pie', () => {
  test('«All rights reserved» solo en ingles, y desde el diccionario', () => {
    for (const fuente of [PORTADA, GRACIAS]) expect(fuente).not.toContain('All rights reserved');
    expect(dictionaries.es.cierre.derechos).toBe('Todos los derechos reservados.');
    expect(dictionaries.ca.cierre.derechos).toBe('Tots els drets reservats.');
    expect(dictionaries.en.cierre.derechos).toBe('All rights reserved.');
  });
});

describe('pregunta de cierre de la portada', () => {
  test('la decidida por Ruben, sin «encajar las piezas» ni «agendar»', () => {
    expect(dictionaries.es.contact.title).toBe('¿Qué es lo que más tiempo te quita cada semana?');
    expect(dictionaries.ca.contact.title).toBe('Què és el que més temps et treu cada setmana?');
    for (const lng of LNGS) {
      const c = dictionaries[lng].contact;
      expect(`${c.title} ${c.subtitle}`).not.toMatch(/encaj|encaix|fit the pieces|agendar|book a meeting/i);
    }
  });
});

describe('bloque de cierre', () => {
  test('el recurso lo lleva, con su pregunta en los tres idiomas', () => {
    expect(RECURSO).toContain('<BloqueCierre');
    for (const lng of LNGS) expect(TEXTOS[lng].cierrePregunta.length).toBeGreaterThan(20);
    for (const lng of LNGS) expect(dictionaries[lng].cierre.escribir.length).toBeGreaterThan(5);
  });

  test('la demo no lo lleva: ya cierra con su boton y su contexto', () => {
    expect(DEMO).not.toContain('BloqueCierre');
  });
});

describe('barra fija del movil', () => {
  test('una sola, comun: la portada y el recurso usan el componente', () => {
    expect(PORTADA).toContain('<BarraContactoMovil');
    expect(PORTADA).not.toContain('showStickyBar');
    expect(RECURSO).toContain('<BarraContactoMovil');
  });
});

describe('franja de pruebas (W6)', () => {
  test('cuatro datos en cada idioma, en la portada, y los idiomas en ingles traducidos', () => {
    expect(PORTADA).toContain('<FranjaPruebas');
    for (const lng of LNGS) expect(dictionaries[lng].hero.franja).toHaveLength(4);
    expect(dictionaries.es.hero.franja.join(' · ')).toBe('Precio cerrado antes de empezar · Sin permanencia · Te atiendo en castellano, català o English · Tu web y tus programas, en el idioma que quieras');
    expect(dictionaries.en.hero.franja[2]).toContain('Spanish, Catalan or English');
  });
});
