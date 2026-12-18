import type { Metadata } from 'next';
import Image from 'next/image';
import { dictionaries, type Locale } from '../../../../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../../../../lib/reserva';
import { BloqueCierre, ID_BLOQUE_CIERRE } from '../../../../components/BloqueCierre';
import { BarraContactoMovil } from '../../../../components/BarraContactoMovil';
import { ChatWidget } from '../../../../components/ChatWidget';
import { ETIQUETAS_GREMIO, type Gremio, demoDeGremio, precioExplicado, rutaGremio } from '../../../../data/gremios';
import { ETIQUETAS_SERVICIO, SERVICIOS, contenidoServicio, rutaServicio } from '../../../../data/servicios';
import { ALTO_CAPTURA, ANCHO_CAPTURA, TRABAJOS } from '../../../../data/trabajos';
import { PieFamilias } from './PieFamilias';
import { CabeceraPaginas } from '../../../../components/CabeceraPaginas';

// La pagina de gremio (UX/UI, «Pagina de gremio»): titular con el problema en sus palabras → entradilla → su ejemplo (un dia
// sin y con la pieza) → los servicios que le sirven → trabajo real → sus dos preguntas y una del catalogo → bloque de cierre con su pregunta.
const BASE_URL = 'https://www.teselarsoftware.com';
const IDIOMAS: Locale[] = ['es', 'ca', 'en'];

/** `hreflang` solo con los idiomas en que existe: una alternativa que da 404 la invalida (SAD, «Metadatos»). */
export function alternativasGremio(g: Gremio): Record<string, string> {
  return Object.fromEntries(g.idiomas.map((l) => [l, `${BASE_URL}${rutaGremio(g, l)}`]));
}

export function metadatosGremio(g: Gremio, idioma: Locale): Metadata {
  const tx = g.textos[idioma]!;
  const url = `${BASE_URL}${rutaGremio(g, idioma)}`;
  const titulo = `${tx.nombre} | Teselar Software`;
  return {
    title: titulo,
    description: tx.descripcion,
    alternates: { canonical: url, languages: alternativasGremio(g) },
    openGraph: {
      type: 'website', url, title: titulo, description: tx.descripcion, siteName: 'Teselar Software',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Teselar Software' }],
    },
    twitter: { card: 'summary_large_image', title: titulo, description: tx.descripcion, images: ['/og-image.png'] },
  };
}

export function PaginaGremio({ gremio, idioma }: { gremio: Gremio; idioma: Locale }) {
  const t = dictionaries[idioma];
  const tx = gremio.textos[idioma]!;
  const e = ETIQUETAS_GREMIO[idioma];
  const es = ETIQUETAS_SERVICIO[idioma];
  const url = `${BASE_URL}${rutaGremio(gremio, idioma)}`;
  const servicios = gremio.servicios.map((id) => SERVICIOS.find((s) => s.id === id)!);
  const general = TRABAJOS.find((tr) => tr.id === gremio.trabajo);
  // La demo con su sector ya elegido y su captura, si el gremio la tiene (reformas, 16/12); si no, el trabajo de la portada.
  const propia = demoDeGremio(gremio, idioma);
  const trabajo = general && (propia
    ? { ...propia, enlace: general.textos[idioma].enlace }
    : { imagen: general.imagen(idioma), href: general.href(idioma), ...general.textos[idioma] });

  // Sin `FAQPage` propio: el layout ya pone uno en todas las paginas y Google no admite dos (15/12).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: es.inicio, item: `${BASE_URL}/${idioma}` },
          { '@type': 'ListItem', position: 2, name: tx.nombre, item: url },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#031622] text-claridad font-sans antialiased selection:bg-innovacion selection:text-[#031622]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* El menu de la web, como en la portada (ADR-126, addenda del 18/12, A) */}
      <CabeceraPaginas
        idioma={idioma}
        idiomas={
            <nav aria-label="Idioma" className="flex gap-3 text-sm font-semibold">
              {IDIOMAS.map((l) => {
                // Donde el gremio no existe (W4), la opcion lleva a la portada de ese idioma, no a un 404 (UX/UI).
                const ruta = rutaGremio(gremio, l);
                return (
                  <a
                    key={l}
                    href={ruta ?? `/${l}`}
                    hrefLang={l}
                    aria-current={l === idioma ? 'page' : undefined}
                    className={l === idioma ? 'text-innovacion' : 'text-claridad/70 hover:text-claridad'}
                  >
                    {l.toUpperCase()}
                  </a>
                );
              })}
            </nav>
        }
      />

      <main className="mx-auto max-w-5xl px-5 md:px-8">
        <nav aria-label={e.sectores} className="pt-10 md:pt-14 text-sm text-claridad/70">
          <ol className="flex flex-wrap gap-x-2">
            <li><a href={`/${idioma}`} className="hover:text-innovacion">{es.inicio}</a> ›</li>
            <li aria-current="page" className="text-claridad/90">{tx.nombre}</li>
          </ol>
        </nav>

        <section className="pt-6 md:pt-8 pb-12 md:pb-16">
          <h1 className="text-[2.1rem] leading-[1.08] md:text-5xl md:leading-[1.05] font-bold tracking-tight text-balance max-w-[22ch]">
            {tx.titulo}
          </h1>
          <p className="mt-6 text-xl md:text-2xl leading-relaxed text-claridad/90 max-w-[58ch] text-pretty">
            {tx.entradilla}
          </p>
        </section>

        <section aria-label={tx.ejemplo.etiquetaCon} className="py-12 md:py-16 border-t border-claridad/10 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-bold text-claridad/70 mb-3">{e.sin}</h2>
            <p className="text-lg leading-relaxed text-claridad/85 text-pretty">{tx.ejemplo.sin}</p>
          </div>
          <div className="rounded-lg bg-teselar p-6">
            <h2 className="text-sm font-bold text-innovacion mb-3">{tx.ejemplo.etiquetaCon}</h2>
            <p className="text-lg leading-relaxed text-claridad/95 text-pretty">{tx.ejemplo.con}</p>
            {tx.pdfEjemplo && (
              <a href={tx.pdfEjemplo.href} className="mt-4 inline-block font-semibold text-claridad underline underline-offset-[6px] decoration-innovacion hover:decoration-claridad">
                {tx.pdfEjemplo.texto}
              </a>
            )}
          </div>
        </section>

        <nav aria-labelledby="te-sirve" className="py-12 md:py-16 border-t border-claridad/10">
          <h2 id="te-sirve" className="text-3xl md:text-4xl font-bold tracking-tight mb-8">{e.teSirve}</h2>
          <ul className="flex flex-col gap-4">
            {servicios.map((s, n) => (
              <li key={s.id}>
                <a href={rutaServicio(s, idioma)} className="text-lg md:text-xl font-semibold text-claridad underline underline-offset-[6px] decoration-innovacion/50 hover:decoration-innovacion">
                  {tx.enlaces[n]}
                </a>
                {/* El precio del catalogo, sin esconderlo (ensayo de la fase 2; Ruben, 15/12: la A) */}
                <p className="mt-1 text-base text-claridad/75 max-w-[60ch] text-pretty">
                  {tx.precios?.[s.id] ?? precioExplicado(s.id, idioma) ?? `${contenidoServicio(s, idioma).precio} ${es.iva}`}
                </p>
              </li>
            ))}
          </ul>
        </nav>

        {trabajo && (
          <section aria-labelledby="funcionando" className="py-12 md:py-16 border-t border-claridad/10 grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
            <Image
              src={trabajo.imagen}
              alt={trabajo.alt}
              width={ANCHO_CAPTURA}
              height={ALTO_CAPTURA}
              loading="lazy"
              unoptimized
              sizes="(min-width: 768px) 40vw, 100vw"
              className="w-full h-auto rounded-lg border border-claridad/10"
            />
            <div>
              <h2 id="funcionando" className="text-2xl md:text-3xl font-bold tracking-tight mb-4">{es.funcionando}</h2>
              <p className="text-lg leading-relaxed text-claridad/90 text-pretty">{trabajo.linea}</p>
              <a href={trabajo.href} className="mt-5 inline-block font-semibold text-claridad underline underline-offset-[6px] decoration-innovacion hover:decoration-claridad">
                {trabajo.enlace}
              </a>
            </div>
          </section>
        )}

        <section aria-labelledby="preguntas" className="py-12 md:py-16 border-t border-claridad/10">
          <h2 id="preguntas" className="text-3xl md:text-4xl font-bold tracking-tight mb-8">{es.preguntas}</h2>
          <div className="flex flex-col divide-y divide-claridad/10 border-y border-claridad/10">
            {[...tx.preguntas, ...gremio.faqs.map((q) => t.faq[q])].map((p) => (
              <details key={p.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg font-semibold leading-snug text-claridad [&::-webkit-details-marker]:hidden">
                  {p.q}
                  <span aria-hidden="true" className="text-innovacion text-2xl leading-none transition-transform duration-200 ease-out group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 text-base leading-relaxed text-claridad/85 max-w-[58ch] text-pretty">{p.a}</p>
              </details>
            ))}
          </div>
        </section>

        <BloqueCierre idioma={idioma} pregunta={tx.cierre} />
      </main>

      <PieFamilias idioma={idioma} derechos={t.cierre.derechos} />

      <ChatWidget lng={idioma} />
      <BarraContactoMovil href={RESERVA_DIAGNOSTICO} texto={t.leads.sticky_cta_long} idCierre={ID_BLOQUE_CIERRE} huecoChat />
    </div>
  );
}
