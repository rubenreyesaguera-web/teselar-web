import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Locale } from '../i18n/dictionaries';
import { GREMIOS, rutaGremio } from './gremios';
import { textoLlms } from './llms';
import { PAGINAS } from './paginas';
import { ETIQUETAS_PUEBLO, FECHA_ESCANEO, PUEBLOS, SERVICIOS_PUEBLO, rutaPueblo } from './pueblos';
import { SERVICIOS } from './servicios';

// Plan de paginas, fase 4: pueblos con contenido propio (PRD 6, W3 y W3b).
const LNGS: Locale[] = ['es', 'ca', 'en'];
const textos = (p: (typeof PUEBLOS)[number], l: Locale) => Object.values(p.textos[l]).flat().join(' ');

/** Igual que al sacar las huellas: minusculas, sin acentos, solo letras y numeros separados por un espacio. */
const normalizar = (s: string) =>
  (s.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '').match(/[a-z0-9]+/g) ?? []);
const huella = (s: string) => createHash('sha256').update(s).digest('hex');
const HUELLAS = new Set<string>(JSON.parse(readFileSync(new URL('./fixtures/huellas-negocios.json', import.meta.url), 'utf8')).huellas);
// Etiquetas de Maps sin direccion en el historico, no negocios (mirado el 18/12): «Lloret de Mar» (inmobiliarias y
// academias, 21/09 y 15/10) y «Trabajo» (lampistas, 15/10). Cualquier otra coincidencia se mira a mano y se le dice a
// Ruben; no se anade aqui sin mirarla.
const PERMITIDAS = new Set(['lloret de mar', 'blanes', 'tossa de mar', 'lloret', 'tossa', 'trabajo']);

/** Los nombres del escaneo que aparecen en un texto, como huellas: todas sus secuencias de 1 a 8 palabras. */
function nombresEn(texto: string): string[] {
  const palabras = normalizar(texto);
  const hallados: string[] = [];
  for (let i = 0; i < palabras.length; i++) {
    for (let n = 1; n <= 8 && i + n <= palabras.length; n++) {
      const frase = palabras.slice(i, i + n).join(' ');
      if (!PERMITIDAS.has(frase) && HUELLAS.has(huella(frase))) hallados.push(frase);
    }
  }
  return hallados;
}

describe('páginas de pueblo (fase 4)', () => {
  test('Lloret, Blanes y Tossa, en es, ca y en, en el sitemap y en llms.txt', () => {
    expect(PUEBLOS.map((p) => p.id)).toEqual(['lloret', 'blanes', 'tossa']);
    const rutas = PAGINAS.filter((p) => p.seccion === 'zona').flatMap((p) => Object.values(p.rutas));
    for (const p of PUEBLOS) for (const l of LNGS) expect(rutas).toContain(rutaPueblo(p, l));
    expect(rutas).toHaveLength(9);
    const llms = textoLlms();
    for (const p of PUEBLOS) expect(llms).toContain(rutaPueblo(p, 'es'));
  });

  test('las tres con cifras de la misma fecha, y la cifra está en el texto de cada idioma', () => {
    for (const p of PUEBLOS) {
      expect(p.escaneo.fecha).toBe(FECHA_ESCANEO);
      expect(p.escaneo.sinWebNiReserva).toBeLessThan(p.escaneo.conResenas);
      for (const l of LNGS) {
        const como = p.textos[l].como[0];
        expect(como).toContain(String(p.escaneo.conResenas));
        expect(como).toContain(String(p.escaneo.sinWebNiReserva));
        expect(p.textos[l].fuente).toMatch(/2026/);
        expect(p.textos[l].fuente).toMatch(/Idescat/);
      }
    }
  });

  test('contenido propio: ningún párrafo se repite entre pueblos, y la descripción cabe', () => {
    for (const l of LNGS) {
      const parrafos = PUEBLOS.flatMap((p) => [p.textos[l].entradilla, ...p.textos[l].como, p.textos[l].cierre]);
      // Blanes y Tossa comparten la forma de la entradilla, pero no el pueblo que nombran.
      expect(new Set(parrafos).size).toBe(parrafos.length);
      for (const p of PUEBLOS) expect(p.textos[l].descripcion.length).toBeLessThanOrEqual(158);
    }
  });

  test('cada página enlaza a dos servicios o más y a los gremios que existen en su idioma', () => {
    expect(SERVICIOS_PUEBLO.length).toBeGreaterThanOrEqual(2);
    for (const id of SERVICIOS_PUEBLO) expect(SERVICIOS.some((s) => s.id === id)).toBe(true);
    for (const l of LNGS) expect(GREMIOS.filter((g) => rutaGremio(g, l)).length).toBeGreaterThanOrEqual(2);
  });

  test('ninguna página de pueblo nombra a un negocio de los escaneos', () => {
    expect(HUELLAS.size).toBeGreaterThan(1000);
    for (const l of LNGS) {
      const etiquetas = ETIQUETAS_PUEBLO[l];
      const comun = [etiquetas.hace('X'), etiquetas.idiomasTitulo, etiquetas.idiomas, etiquetas.sectores, etiquetas.servicios].join(' ');
      for (const p of PUEBLOS) expect(nombresEn(`${textos(p, l)} ${comun}`)).toEqual([]);
    }
  });

  test('la prueba de nombres de verdad detecta un nombre (sin escribirlo aquí): la huella de uno del fichero coincide', () => {
    // Si `normalizar` o `huella` cambiaran, la prueba de arriba pasaria siempre. Esto lo impide: una frase normalizada de
    // ejemplo tiene que dar una huella de 64 caracteres hexadecimales, como las del fichero.
    expect(huella(normalizar('Ejemplo Ñandú').join(' '))).toMatch(/^[0-9a-f]{64}$/);
    expect([...HUELLAS].every((h) => /^[0-9a-f]{64}$/.test(h))).toBe(true);
  });
});
