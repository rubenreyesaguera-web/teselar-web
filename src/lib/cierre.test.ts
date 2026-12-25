import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { dictionaries } from '../i18n/dictionaries';
import { TEXTOS } from '../data/cuandoAlgoFalla';
import { TRABAJOS, TRABAJOS_DE_PAGINA } from '../data/trabajos';
import { SERVICIOS } from '../data/servicios';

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

describe('la charla en la cabecera del movil', () => {
  test('la portada y la cabecera comun la turnan con los idiomas, y no queda barra fija abajo', () => {
    const CABECERA = leer('../components/CabeceraPaginasCliente.tsx');
    expect(PORTADA).toContain('<TurnoCharla');
    expect(PORTADA).toContain('data-primera-charla');
    expect(CABECERA).toContain('<TurnoCharla');
    expect(PORTADA + RECURSO + CABECERA).not.toMatch(/BarraContactoMovil|sticky-cta-bar/);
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

describe('trabajos reales (W5)', () => {
  test('tres trabajos, con su captura en cada idioma y su texto', () => {
    expect(TRABAJOS.map((t) => t.id)).toEqual(['reservas', 'demo', 'asistente']);
    for (const tr of TRABAJOS)
      for (const lng of LNGS) {
        expect(existsSync(new URL(`../../public${tr.imagen(lng)}`, import.meta.url))).toBe(true);
        const t = tr.textos[lng];
        expect(t.linea.length).toBeGreaterThan(30);
        expect(t.alt.length).toBeGreaterThan(30);
        expect(t.enlace).toBeTruthy();
      }
  });

  test('sin nombrar herramientas ni decir que el codigo lo escribe una IA (31/10, ADR-123)', () => {
    const todo = JSON.stringify(TRABAJOS.map((t) => t.textos));
    expect(todo).not.toMatch(/claude|anthropic|gemini|groq|openrouter|chatgpt|obsidian|c[oó]digo|codi |code/i);
  });

  test('la web de Argen, en Web Completa y no en la portada; y la ficha lo incluye sin prometer un puesto (Ruben, 22/12)', () => {
    expect(TRABAJOS.some((t) => t.id === 'argen')).toBe(false);
    expect(readFileSync(new URL('../components/TrabajosReales.tsx', import.meta.url), 'utf8') + PORTADA).not.toMatch(/TRABAJOS_DE_PAGINA|argen/i);
    expect(SERVICIOS.find((s) => s.id === 'web-completa')?.trabajo).toBe('argen');
    const argen = TRABAJOS_DE_PAGINA.find((t) => t.id === 'argen')!;
    const SIN_PROMESA = { es: /sin prometerte en qué puesto/, ca: /sense prometre’t en quin lloc/, en: /no promises about where/ };
    for (const lng of LNGS) {
      expect(existsSync(new URL(`../../public${argen.imagen(lng)}`, import.meta.url))).toBe(true);
      expect(argen.href(lng)).toMatch(/^https:\/\/argenenergias\.es\//);
      const s5 = dictionaries[lng].services.s5;
      expect(s5.f5).toContain('7');
      expect(s5.f7).toMatch(SIN_PROMESA[lng]);
    }
  });

  test('la peluqueria de prueba, en «Programa de citas», con su enlace en cada idioma y dicha como inventada (Ruben, 22 y 23/12)', () => {
    expect(SERVICIOS.find((s) => s.id === 'citas')?.trabajo).toBe('peluqueria');
    const p = TRABAJOS_DE_PAGINA.find((t) => t.id === 'peluqueria')!;
    const INVENTADA = { es: /es inventada/, ca: /és inventada/, en: /is made up/ };
    for (const lng of LNGS) {
      expect(existsSync(new URL(`../../public${p.imagen(lng)}`, import.meta.url))).toBe(true);
      expect(p.href(lng)).toBe(`https://reservas.teselarsoftware.es/${lng}/la-tijera-verde?o=web`);
      expect(p.textos[lng].linea2).toMatch(INVENTADA[lng]);
    }
    expect(readFileSync(new URL('../app/[lng]/[familia]/[slug]/page.tsx', import.meta.url), 'utf8')).toContain("trabajo.id === 'peluqueria'");
  });

  test('en la portada, entre el catalogo y los precios', () => {
    const i = PORTADA.indexOf('<TrabajosReales');
    expect(i).toBeGreaterThan(PORTADA.indexOf('id="services"'));
    expect(i).toBeLessThan(PORTADA.indexOf('id="pricing"'));
  });
});
