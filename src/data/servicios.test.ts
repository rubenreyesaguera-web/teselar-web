import { describe, expect, test } from 'bun:test';
import { dictionaries } from '../i18n/dictionaries';
import { FAMILIA_SERVICIOS, SERVICIOS, contenidoServicio, rutaServicio, servicioPorSlug } from './servicios';
import { TRABAJOS, TRABAJOS_DE_PAGINA } from './trabajos';

// Fase 1, tramo 4 del plan de paginas (ADR-126, W9): las diez paginas de servicio en los tres idiomas.
const LNGS = ['es', 'ca', 'en'] as const;

describe('paginas de servicio', () => {
  test('diez, y cada servicio del catalogo tiene la suya', () => {
    expect(SERVICIOS).toHaveLength(10);
    const claves = SERVICIOS.map((s) => s.clave).sort();
    expect(claves).toEqual(['mantenimiento', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9']);
  });

  test('datos completos en cada idioma: direccion, pregunta de cierre, titulo, para quien, precio e incluye', () => {
    for (const s of SERVICIOS)
      for (const lng of LNGS) {
        expect(s.slug[lng]).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(s.cierre[lng]?.length ?? 0).toBeGreaterThan(20);
        const c = contenidoServicio(s, lng);
        expect(c.titulo.length).toBeGreaterThan(3);
        expect(c.ideal.length).toBeGreaterThan(20);
        expect(c.precio).toMatch(/\d|medida|mida|custom/i);
        expect(c.bloques.flatMap((b) => b.items).length).toBeGreaterThanOrEqual(4);
      }
  });

  test('cada una con su escena en los tres idiomas: sin ella no se publica (Ruben, 15/12)', () => {
    for (const s of SERVICIOS)
      for (const lng of LNGS) expect(s.escena?.[lng]?.length ?? 0).toBeGreaterThan(60);
  });

  test('direcciones unicas en cada idioma y que se resuelven a su servicio', () => {
    for (const lng of LNGS) {
      const slugs = SERVICIOS.map((s) => s.slug[lng]);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const s of SERVICIOS) {
        expect(rutaServicio(s, lng)).toBe(`/${lng}/${FAMILIA_SERVICIOS[lng]}/${s.slug[lng]}`);
        expect(servicioPorSlug(lng, FAMILIA_SERVICIOS[lng], s.slug[lng])).toBe(s);
      }
      // La familia de otro idioma no vale: /es/serveis/... da 404.
      expect(servicioPorSlug(lng, 'otra', SERVICIOS[0].slug[lng])).toBeUndefined();
    }
  });

  test('sus preguntas existen en los tres idiomas', () => {
    for (const s of SERVICIOS)
      for (const lng of LNGS)
        for (const q of s.faqs) {
          expect(dictionaries[lng].faq[q].q.length).toBeGreaterThan(5);
          expect(dictionaries[lng].faq[q].a.length).toBeGreaterThan(20);
        }
  });

  test('los trabajos reales llevan a una pagina que existe', () => {
    const rutas = new Set(LNGS.flatMap((lng) => SERVICIOS.map((s) => rutaServicio(s, lng))));
    for (const tr of TRABAJOS)
      for (const lng of LNGS) {
        const href = tr.href(lng);
        expect(rutas.has(href) || href === `/${lng}/demo`).toBe(true);
      }
    for (const s of SERVICIOS) if (s.trabajo) expect([...TRABAJOS, ...TRABAJOS_DE_PAGINA].some((t) => t.id === s.trabajo)).toBe(true);
  });
});

describe('titulos de servicio', () => {
  test('en castellano y catalan, solo la primera en mayuscula (revision del 15/12), salvo los nombres de producto', () => {
    const productos = /Web (Esencial|Essencial|Completa|Inmobiliaria|Immobiliària)|IA/;
    for (const lng of ['es', 'ca'] as const)
      for (const s of SERVICIOS) {
        const resto = contenidoServicio(s, lng).titulo.replace(productos, '').split(/\s+/).slice(1);
        for (const palabra of resto) expect(palabra).not.toMatch(/^[A-ZÁÉÍÓÚÀÈÒÇ][a-záéíóúàèòçï]/);
      }
  });
});
