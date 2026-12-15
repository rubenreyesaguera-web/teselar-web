// «Trabajos reales» (ADR-126, W5): captura arriba con su tamano fijo (no mueve la pagina al cargar), una linea debajo y
// un enlace a su servicio. Tres columnas desde `md`, una en el movil. Las imagenes, en WebP y con carga diferida: la
// portada no debe pasar de ~450 KB (fase 0: 363 KB). Sin estado: se pinta igual en el servidor y en el navegador.
import Image from 'next/image';
import type { Locale } from '../i18n/dictionaries';
import { ALTO_CAPTURA, ANCHO_CAPTURA, TITULO_TRABAJOS, TRABAJOS } from '../data/trabajos';

export function TrabajosReales({ idioma }: { idioma: Locale }) {
  return (
    <section id="trabajos" aria-labelledby="trabajos-titulo" className="relative z-10 px-4 md:px-8 py-16 md:py-24 content-visibility-auto">
      <div className="max-w-7xl mx-auto">
        <h2 id="trabajos-titulo" className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.02] text-claridad mb-10 md:mb-14 [text-wrap:balance]">
          {TITULO_TRABAJOS[idioma]}
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {TRABAJOS.map((tr) => {
            const t = tr.textos[idioma];
            return (
              <li key={tr.id} className="flex flex-col gap-4">
                <Image
                  src={tr.imagen(idioma)}
                  alt={t.alt}
                  width={ANCHO_CAPTURA}
                  height={ALTO_CAPTURA}
                  loading="lazy"
                  unoptimized
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="w-full h-auto rounded-lg border border-claridad/10"
                />
                <p className="text-base md:text-lg leading-relaxed text-claridad/90 [text-wrap:pretty]">{t.linea}</p>
                <a
                  href={tr.href(idioma)}
                  className="self-start font-semibold text-base text-claridad underline underline-offset-[6px] decoration-innovacion hover:decoration-claridad transition-colors duration-150"
                >
                  {t.enlace}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
