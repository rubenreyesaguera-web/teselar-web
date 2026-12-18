import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import sitemap from '../app/sitemap';
import { generateStaticParams as rutasServicio } from '../app/[lng]/[familia]/[slug]/page';
import { textoLlms } from './llms';
import { BASE_URL, IDIOMAS, PAGINAS } from './paginas';

// Fase 1, tramo 6 del plan de paginas (SAD, «Sitemap», «`llms.txt`» y «Pruebas»): sitemap = rutas, `llms.txt` ⊇ sitemap.
const urls = sitemap().map((e) => e.url);
const quitarBase = (u: string) => u.slice(BASE_URL.length);

describe('sitemap', () => {
  test('sin repetidas y todas en www', () => {
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) expect(u.startsWith(`${BASE_URL}/`) || u === BASE_URL).toBe(true);
  });

  test('las paginas de servicio son exactamente las que genera su ruta (ni falta ni sobra ninguna)', () => {
    const esServicio = (r: string) => /^\/(es|ca|en)\/(servicios|serveis|services)\//.test(r);
    const deLaRuta = rutasServicio().map((p) => `/${p.lng}/${p.familia}/${p.slug}`).filter(esServicio).sort();
    const delSitemap = urls.map(quitarBase).filter(esServicio).sort();
    expect(delSitemap).toEqual(deLaRuta);
    expect(delSitemap).toHaveLength(30);
  });

  test('los gremios son exactamente los que genera la misma ruta, solo en sus idiomas', () => {
    const deLaRuta = rutasServicio().map((p) => `/${p.lng}/${p.familia}/${p.slug}`).filter((r) => /^\/(es|ca|en)\/(sectores|sectors)\//.test(r)).sort();
    const delSitemap = urls.map(quitarBase).filter((r) => /^\/(es|ca|en)\/(sectores|sectors)\//.test(r)).sort();
    expect(delSitemap).toEqual(deLaRuta);
    expect(delSitemap.length).toBeGreaterThanOrEqual(5);
  });

  test('los pueblos son exactamente los que genera la misma ruta, en los tres idiomas (fase 4)', () => {
    const esPueblo = (r: string) => /^\/(es|ca|en)\/(zona|area)\//.test(r);
    const deLaRuta = rutasServicio().map((p) => `/${p.lng}/${p.familia}/${p.slug}`).filter(esPueblo).sort();
    const delSitemap = urls.map(quitarBase).filter(esPueblo).sort();
    expect(delSitemap).toEqual(deLaRuta);
    expect(delSitemap).toHaveLength(9);
  });

  test('el resto existe como pagina en `src/app/[lng]/`', () => {
    for (const r of urls.map(quitarBase)) {
      if (/^\/(es|ca|en)\/(servicios|serveis|services|sectores|sectors|zona|area|glosario|glossari)(\/|$)/.test(r)) continue;
      const resto = r.replace(/^\/(es|ca|en)/, '');
      const fichero = new URL(`../app/[lng]${resto}/page.tsx`, import.meta.url);
      expect(existsSync(fichero)).toBe(true);
    }
  });

  test('cada entrada lleva sus alternativas de idioma, y la suya entre ellas', () => {
    for (const e of sitemap()) {
      const alt = e.alternates?.languages as Record<string, string>;
      expect(Object.values(alt)).toContain(e.url);
      for (const url of Object.values(alt)) expect(urls).toContain(url);
    }
  });

  test('la raiz, los textos legales y lo privado no van', () => {
    expect(urls).not.toContain(BASE_URL);
    expect(urls.some((u) => /\/(legal|gracias|c|p|panel)\//.test(quitarBase(u)))).toBe(false);
  });
});

describe('llms.txt', () => {
  const texto = textoLlms();

  test('contiene cada pagina del sitemap (⊇)', () => {
    for (const u of urls) expect(texto).toContain(`(${u})`);
  });

  test('conserva lo escrito a mano: cabecera, como se empieza, catalogo, condiciones y resumen en ingles', () => {
    expect(texto.startsWith('# Teselar Software\n')).toBe(true);
    for (const h of ['## Cómo se empieza', '## Catálogo de servicios', '## Condiciones', '## Summary (English)'])
      expect(texto).toContain(h);
    expect(texto).toContain('https://reservas.teselarsoftware.com/teselarsoftware');
  });

  test('una linea por pagina de servicio, con su precio', () => {
    const servicios = texto.split('## Servicios')[1].split('\n## ')[0].split('\n').filter((l) => l.startsWith('- ['));
    expect(servicios).toHaveLength(PAGINAS.filter((p) => p.seccion === 'servicios').length);
    for (const l of servicios) expect(l).toMatch(/Precio: .*(\d|medida)/);
  });

  test('la ruta lo sirve estatico, y ya no hay un fichero en public/ que la tape', () => {
    expect(readFileSync(new URL('../app/llms.txt/route.ts', import.meta.url), 'utf8')).toContain("dynamic = 'force-static'");
    expect(existsSync(new URL('../../public/llms.txt', import.meta.url))).toBe(false);
  });
});

describe('schema Person (W8b)', () => {
  const LAYOUT = readFileSync(new URL('../app/[lng]/layout.tsx', import.meta.url), 'utf8');
  test('con @id propio, cargo y worksFor; el founder de la Organization apunta a el', () => {
    expect(LAYOUT).toContain("founder: { '@id': founderId }");
    expect(LAYOUT).toMatch(/'@type': 'Person',\s*'@id': founderId,[\s\S]*?jobTitle:[\s\S]*?worksFor: \{ '@id': organizationId \}/);
  });
  test('sin perfiles personales de Ruben', () => {
    const persona = LAYOUT.split("'@type': 'Person'")[1].split('},\n      {')[0];
    expect(persona).not.toContain('sameAs');
  });
});

test('idiomas: los tres', () => expect(IDIOMAS).toEqual(['es', 'ca', 'en']));
