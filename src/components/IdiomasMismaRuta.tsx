'use client';

import { usePathname } from 'next/navigation';
import type { Locale } from '../i18n/dictionaries';

// Los idiomas de la cabecera en las paginas cuya ruta solo cambia en el prefijo (legales y «Cuando algo falla»): la misma
// pagina en el otro idioma. Las de servicio, sector, pueblo y glosario montan los suyos, porque su ruta cambia entera.
export function IdiomasMismaRuta({ idioma }: { idioma: Locale }) {
  const ruta = usePathname() ?? `/${idioma}`;
  const resto = ruta.replace(/^\/(es|ca|en)(?=\/|$)/, '');
  return (
    <nav aria-label="Idioma" className="flex gap-3 text-sm font-semibold">
      {(['es', 'ca', 'en'] as const).map((l) => (
        <a
          key={l}
          href={`/${l}${resto}`}
          hrefLang={l}
          aria-current={l === idioma ? 'page' : undefined}
          className={l === idioma ? 'text-innovacion' : 'text-claridad/70 hover:text-claridad'}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}
