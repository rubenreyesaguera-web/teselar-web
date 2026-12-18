// Las paginas publicas e indexables, en una sola lista (plan de paginas, fase 1, tramo 6; SAD, «Sitemap» y «`llms.txt`»).
// De aqui salen el sitemap y la lista de `llms.txt`, asi que una pagina nueva entra en los dos a la vez y una prueba
// comprueba que no falte ni sobre ninguna. Cada familia nueva (gremios, pueblos, glosario: fases 2 a 5) se suma aqui.
//
// Fuera, a proposito: la raiz (el middleware la redirige; al sitemap solo van direcciones finales, 20/10), los textos
// legales y «gracias» (no son paginas que se busquen), y las de colaboradores (`/c/…`) y propuestas (`/p/…`), privadas.
import type { Locale } from '../i18n/dictionaries';
import { SLUG, TEXTOS } from './cuandoAlgoFalla';
import { GREMIOS, rutaGremio } from './gremios';
import { PUEBLOS, rutaPueblo } from './pueblos';
import { ETIQUETAS_GLOSARIO, GLOSARIO, IDIOMAS_GLOSARIO, rutaIndiceGlosario, rutaTermino } from './glosario';
import { SERVICIOS, contenidoServicio, rutaServicio } from './servicios';

export const BASE_URL = 'https://www.teselarsoftware.com';
export const IDIOMAS: Locale[] = ['es', 'ca', 'en'];

export type Seccion = 'inicio' | 'servicios' | 'sectores' | 'zona' | 'glosario' | 'recursos';

export interface PaginaPublica {
  seccion: Seccion;
  /** Ruta en cada idioma en que existe (solo esos: una `hreflang` a un 404 la invalida). */
  rutas: Partial<Record<Locale, string>>;
  prioridad: number;
  frecuencia: 'weekly' | 'monthly';
  /** Para `llms.txt`, en castellano: nombre y una linea de lo que hay. */
  nombre: string;
  resumen: string;
}

const enTodos = (ruta: (lng: Locale) => string) => Object.fromEntries(IDIOMAS.map((l) => [l, ruta(l)])) as Record<Locale, string>;

export const PAGINAS: PaginaPublica[] = [
  {
    seccion: 'inicio', rutas: enTodos((l) => `/${l}`), prioridad: 1, frecuencia: 'weekly',
    nombre: 'Inicio', resumen: 'qué hace Teselar, los servicios con sus precios y cómo se empieza.',
  },
  {
    seccion: 'inicio', rutas: enTodos((l) => `/${l}/demo`), prioridad: 0.8, frecuencia: 'monthly',
    nombre: 'Demo', resumen: 'un programa de gestión de ejemplo para verlo funcionando.',
  },
  ...SERVICIOS.map((s): PaginaPublica => {
    const c = contenidoServicio(s, 'es');
    return {
      seccion: 'servicios', rutas: enTodos((l) => rutaServicio(s, l)), prioridad: 0.9, frecuencia: 'monthly',
      nombre: c.titulo, resumen: `${c.ideal.replace(/\.$/, '')}. Precio: ${c.precio.replace(/^A /, 'a ')}.`,
    };
  }),
  ...GREMIOS.map((g): PaginaPublica => {
    const tx = g.textos.es ?? g.textos.ca!;
    return {
      seccion: 'sectores', rutas: Object.fromEntries(g.idiomas.map((l) => [l, rutaGremio(g, l)!])), prioridad: 0.8,
      frecuencia: 'monthly', nombre: tx.nombre, resumen: tx.descripcion.replace(/\.$/, '') + '.',
    };
  }),
  ...PUEBLOS.map((p): PaginaPublica => ({
    seccion: 'zona', rutas: enTodos((l) => rutaPueblo(p, l)), prioridad: 0.7, frecuencia: 'monthly',
    nombre: p.textos.es.titulo,
    resumen: `cómo se pide hora hoy en sus negocios (escaneo del ${p.escaneo.fecha.split('-').reverse().join('/')}) y lo que se hace para ellos.`,
  })),
  {
    seccion: 'glosario', rutas: Object.fromEntries(IDIOMAS_GLOSARIO.map((l) => [l, rutaIndiceGlosario(l)])), prioridad: 0.6,
    frecuencia: 'monthly', nombre: ETIQUETAS_GLOSARIO.es.glosario, resumen: 'las palabras de la tecnología, agrupadas por para qué sirven.',
  },
  ...GLOSARIO.map((t): PaginaPublica => ({
    seccion: 'glosario', rutas: Object.fromEntries(IDIOMAS_GLOSARIO.map((l) => [l, rutaTermino(t, l)])), prioridad: 0.6,
    frecuencia: 'monthly', nombre: t.textos.es.nombre, resumen: t.textos.es.entradilla.split('. ')[0].replace(/\.$/, '') + '.',
  })),
  {
    seccion: 'recursos', rutas: enTodos((l) => `/${l}/recursos/${SLUG}`), prioridad: 0.7, frecuencia: 'monthly',
    nombre: TEXTOS.es.tituloCorto, resumen: TEXTOS.es.descripcion,
  },
];

export const urlAbsoluta = (ruta: string) => `${BASE_URL}${ruta}`;
