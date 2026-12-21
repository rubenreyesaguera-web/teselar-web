import type { Metadata } from 'next';
import { urlAbsoluta } from '../data/paginas';

// Las paginas legales de cliente (privacidad, cookies y aviso legal) no pueden exportar metadatos, y sin ellos heredaban
// los de la portada: canonica /es (Google las tomaba por copias de la portada). Cada una lleva su layout con esto
// (Search Console, 21/12). Condiciones declara los suyos en su propia pagina.
export type PaginaLegal = 'privacidad' | 'cookies' | 'aviso-legal';

export function metadatosLegal(pagina: PaginaLegal, lng: string): Metadata {
  const ruta = (l: string) => urlAbsoluta(`/${l}/legal/${pagina}`);
  const idioma = lng === 'ca' || lng === 'en' ? lng : 'es';
  return {
    alternates: {
      canonical: ruta(idioma),
      languages: { 'es-ES': ruta('es'), 'ca-ES': ruta('ca'), 'en-US': ruta('en') },
    },
  };
}
