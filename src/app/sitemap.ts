import { MetadataRoute } from 'next';
import { PAGINAS, urlAbsoluta } from '../data/paginas';

// Generado desde `src/data/paginas.ts` (plan de paginas, fase 1, tramo 6): cada pagina en cada idioma en que existe, con
// sus alternativas `hreflang` (la misma pagina en otro idioma). Antes se escribia a mano y se quedaron fuera las diez
// paginas de servicio. La raiz no va (20/10): el middleware la redirige, y al sitemap solo van direcciones finales.
export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();
  return PAGINAS.flatMap((p) => {
    const languages = Object.fromEntries(Object.entries(p.rutas).map(([l, r]) => [l, urlAbsoluta(r)]));
    return Object.values(p.rutas).map((ruta) => ({
      url: urlAbsoluta(ruta),
      lastModified: ahora,
      changeFrequency: p.frecuencia,
      priority: p.prioridad,
      alternates: { languages },
    }));
  });
}
