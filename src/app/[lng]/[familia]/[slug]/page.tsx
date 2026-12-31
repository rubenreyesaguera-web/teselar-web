import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { dictionaries, type Locale } from '../../../../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../../../../lib/reserva';
import { BloqueCierre, ID_BLOQUE_CIERRE } from '../../../../components/BloqueCierre';
import { ChatWidget } from '../../../../components/ChatWidget';
import { SeccionCerebro, tituloCerebro } from '../../../../components/cerebro/SeccionCerebro';
import {
  ETIQUETAS_SERVICIO, FAMILIA_SERVICIOS, SERVICIOS, contenidoServicio, rutaServicio, servicioPorSlug,
} from '../../../../data/servicios';
import { ALTO_CAPTURA, ANCHO_CAPTURA, TRABAJOS, TRABAJOS_DE_PAGINA } from '../../../../data/trabajos';
import { GREMIOS, gremioPorSlug, gremiosDeServicio, rutaGremio } from '../../../../data/gremios';
import { PaginaGremio, metadatosGremio } from './PaginaGremio';
import { PaginaPueblo, metadatosPueblo } from './PaginaPueblo';
import { PUEBLOS, puebloPorSlug, rutaPueblo } from '../../../../data/pueblos';
import { GLOSARIO, IDIOMAS_GLOSARIO, rutaTermino, terminoPorSlug } from '../../../../data/glosario';
import { PaginaTermino, metadatosTermino } from './PaginaTermino';
import { PieFamilias } from './PieFamilias';
import { CabeceraPaginas } from '../../../../components/CabeceraPaginas';
import { SeccionProcesos } from '../../../../components/SeccionProcesos';
import { PROCESOS } from '../../../../data/procesos';
import { Haces } from '../../../../components/portada/Haces';
import '../../../../components/portada/base.css';
import '../../../../components/portada/paginas.css';

// Las paginas de servicio (ADR-126, W9, fase 1, tramo 4): una ruta para las familias de paginas (servicios ahora; gremios
// y pueblos en las fases 2 a 5), con el segmento de la familia traducido (`/es/servicios`, `/ca/serveis`,
// `/en/services`). Todas estaticas; cualquier otra combinacion da 404 de verdad (SAD: nada de redirecciones silenciosas).
const BASE_URL = 'https://www.teselarsoftware.com';
const IDIOMAS: Locale[] = ['es', 'ca', 'en'];

export const dynamicParams = false;

export function generateStaticParams() {
  const servicios = IDIOMAS.flatMap((lng) => SERVICIOS.map((s) => ({ lng, familia: FAMILIA_SERVICIOS[lng], slug: s.slug[lng] })));
  // Gremios: solo en sus idiomas (W4). `/en/sectors/instaladores` no se genera y, con `dynamicParams = false`, da 404.
  const gremios = IDIOMAS.flatMap((lng) =>
    GREMIOS.flatMap((g) => {
      const ruta = rutaGremio(g, lng);
      if (!ruta) return [];
      const [, , familia, slug] = ruta.split('/');
      return [{ lng, familia, slug }];
    }),
  );
  // Pueblos (fase 4): en los tres idiomas (W4).
  const pueblos = IDIOMAS.flatMap((lng) => PUEBLOS.map((p) => {
    const [, , familia, slug] = rutaPueblo(p, lng).split('/');
    return { lng, familia, slug };
  }));
  // Glosario (fase 4): en es y ca (W4). `/en/...` no se genera y da 404.
  const glosario = IDIOMAS_GLOSARIO.flatMap((lng) => GLOSARIO.map((t) => {
    const [, , familia, slug] = rutaTermino(t, lng).split('/');
    return { lng, familia, slug };
  }));
  return [...servicios, ...gremios, ...pueblos, ...glosario];
}

type Params = Promise<{ lng: string; familia: string; slug: string }>;

async function resolver(params: Params) {
  const { lng, familia, slug } = await params;
  if (!IDIOMAS.includes(lng as Locale)) notFound();
  const idioma = lng as Locale;
  const servicio = servicioPorSlug(idioma, familia, slug);
  const gremio = servicio ? undefined : gremioPorSlug(idioma, familia, slug);
  const pueblo = servicio || gremio ? undefined : puebloPorSlug(idioma, familia, slug);
  const termino = servicio || gremio || pueblo ? undefined : terminoPorSlug(idioma, familia, slug);
  if (!servicio && !gremio && !pueblo && !termino) notFound();
  return { idioma, servicio, gremio, pueblo, termino };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { idioma, servicio, gremio, pueblo, termino } = await resolver(params);
  if (gremio) return metadatosGremio(gremio, idioma);
  if (pueblo) return metadatosPueblo(pueblo, idioma);
  if (termino) return metadatosTermino(termino, idioma as 'es' | 'ca');
  if (!servicio) notFound();
  const c = contenidoServicio(servicio, idioma);
  const url = `${BASE_URL}${rutaServicio(servicio, idioma)}`;
  const descripcion = c.ideal.length > 158 ? `${c.ideal.slice(0, 155).replace(/\s+\S*$/, '')}…` : c.ideal;
  return {
    title: `${c.titulo} | Teselar Software`,
    description: descripcion,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(IDIOMAS.map((l) => [l, `${BASE_URL}${rutaServicio(servicio, l)}`])),
    },
    openGraph: {
      type: 'website', url, title: c.titulo, description: descripcion, siteName: 'Teselar Software',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Teselar Software' }],
    },
    twitter: { card: 'summary_large_image', title: c.titulo, description: descripcion, images: ['/og-image.png'] },
  };
}

export default async function PaginaFamilia({ params }: { params: Params }) {
  const { idioma, servicio, gremio, pueblo, termino } = await resolver(params);
  if (gremio) return <PaginaGremio gremio={gremio} idioma={idioma} />;
  if (pueblo) return <PaginaPueblo pueblo={pueblo} idioma={idioma} />;
  if (termino) return <PaginaTermino termino={termino} idioma={idioma as 'es' | 'ca'} />;
  if (!servicio) notFound();
  const t = dictionaries[idioma];
  const e = ETIQUETAS_SERVICIO[idioma];
  const c = contenidoServicio(servicio, idioma);
  const trabajo = [...TRABAJOS, ...TRABAJOS_DE_PAGINA].find((tr) => tr.id === servicio.trabajo);
  const i = SERVICIOS.indexOf(servicio);
  const vecinos = [SERVICIOS[(i + SERVICIOS.length - 1) % SERVICIOS.length], SERVICIOS[(i + 1) % SERVICIOS.length]];
  const url = `${BASE_URL}${rutaServicio(servicio, idioma)}`;

  // Los titulos que ya tiene la pagina, para la linea y el desplegable de la cabecera (ADR-131)
  const secciones = [
    { id: 'entrada', nombre: c.titulo },
    { id: 'precio', nombre: e.precio },
    ...(servicio.id === 'ia' ? [{ id: 'cerebro', nombre: tituloCerebro(idioma) }] : []),
    ...(servicio.id === 'gestion' ? [{ id: 'procesos', nombre: PROCESOS[idioma].corto }] : []),
    { id: 'incluye', nombre: e.incluye },
    { id: 'no-entra', nombre: e.noEntra },
    ...(trabajo ? [{ id: 'funcionando', nombre: e.funcionando }] : []),
    { id: 'preguntas', nombre: e.preguntas },
    { id: ID_BLOQUE_CIERRE, nombre: t.nav.contact },
  ];

  // Service con su Offer, enlazado por @id a la Organization del layout, y las migas (SAD, «Metadatos y schema»).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#servicio`,
        name: c.titulo,
        description: c.ideal,
        url,
        inLanguage: idioma,
        provider: { '@id': `${BASE_URL}/#organization` },
        areaServed: ['Lloret de Mar', 'Blanes', 'Tossa de Mar', 'Girona', 'Costa Brava'],
        offers: {
          '@type': 'Offer',
          priceSpecification: { '@type': 'PriceSpecification', price: c.precio, priceCurrency: 'EUR', valueAddedTaxIncluded: false },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: e.inicio, item: `${BASE_URL}/${idioma}` },
          { '@type': 'ListItem', position: 2, name: e.servicios, item: `${BASE_URL}/${idioma}#services` },
          { '@type': 'ListItem', position: 3, name: c.titulo, item: url },
        ],
      },
    ],
  };

  return (
    <div className="portada familia min-h-screen bg-[#031622] text-claridad font-sans antialiased selection:bg-innovacion selection:text-[#031622]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script
        dangerouslySetInnerHTML={{
          __html:
            "(function(){function abrir(){var d=location.hash&&document.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS'){d.open=true;}}addEventListener('hashchange',abrir);addEventListener('DOMContentLoaded',abrir);})();",
        }}
      />
      {/* El menu de la web, como en la portada (ADR-126, addenda del 18/12, A) */}
      <CabeceraPaginas
        idioma={idioma}
        fija
        secciones={secciones}
        enServicios
        idiomas={
            <nav aria-label="Idioma" className="flex gap-3 text-sm font-semibold">
              {IDIOMAS.map((l) => (
                <a
                  key={l}
                  href={rutaServicio(servicio, l)}
                  hrefLang={l}
                  aria-current={l === idioma ? 'page' : undefined}
                  className={l === idioma ? 'text-innovacion' : 'text-claridad/70 hover:text-claridad'}
                >
                  {l.toUpperCase()}
                </a>
              ))}
            </nav>
        }
      />

      <main>
        <section id="entrada" className="entrada-servicio">
          <Haces de="precio" />
          <nav aria-label={e.servicios} className="text-sm text-claridad/70">
            <ol className="flex flex-wrap gap-x-2">
              <li><a href={`/${idioma}`} className="hover:text-innovacion">{e.inicio}</a> ›</li>
              <li><a href={`/${idioma}#services`} className="hover:text-innovacion">{e.servicios}</a> ›</li>
              <li aria-current="page" className="text-claridad/90">{c.titulo}</li>
            </ol>
          </nav>
          <h1 className="titular-corto">
            {c.titulo}
          </h1>
          {servicio.escena && (
            <p className="mt-6 text-xl md:text-2xl leading-relaxed text-claridad/90 max-w-[60ch] text-pretty">{servicio.escena[idioma]}</p>
          )}
          {servicio.escenaDespues && (
            <p className="mt-4 text-xl md:text-2xl leading-relaxed font-semibold max-w-[60ch] text-pretty">{servicio.escenaDespues[idioma]}</p>
          )}
          {servicio.enlaceEscena && (
            <a
              href={`#${servicio.enlaceEscena.faq}`}
              className="mt-4 inline-block text-base font-semibold text-innovacion underline underline-offset-4 decoration-innovacion/40 hover:decoration-innovacion transition-colors"
            >
              {servicio.enlaceEscena.texto[idioma]} ↓
            </a>
          )}
          <div className="para mt-10">
              <h2 className="text-sm font-bold text-innovacion mb-3">{e.paraQuien}</h2>
              <p className="text-lg leading-relaxed text-claridad/90 max-w-[58ch] text-pretty">{c.ideal}</p>
            </div>
          <div id="precio" className="hoja hoja-precio">
              <h2 className="text-sm font-bold mb-2">{e.precio}</h2>
              <p className="cifra text-2xl md:text-3xl font-bold leading-tight">{c.precio}</p>
              <p className="mt-1 text-sm">{e.iva}</p>
              {servicio.notaPrecio && (
                <p className="mt-3 text-base leading-relaxed text-pretty">{servicio.notaPrecio[idioma]}</p>
              )}
              <a
                data-primera-charla
                href={RESERVA_DIAGNOSTICO}
                target="_blank"
                rel="noopener noreferrer"
                className="boton-hoja lleno mt-5 inline-flex"
              >
                {t.hero.cta_alt}
              </a>
          </div>
        </section>

        {servicio.id === 'ia' && <SeccionCerebro idioma={idioma} />}

        {servicio.id === 'gestion' && <SeccionProcesos idioma={idioma} />}

        <section id="s-incluye" aria-labelledby="incluye">
          <Haces de="incluye" />
          <h2 id="incluye" className="titulo">{e.incluye}</h2>
          <div className={`hoja hoja-lista ${c.notas.length === 1 && c.bloques.length === 1 ? 'con-nota' : ''}`}>
          {c.notas.map((n) => (
            <p key={n} className="nota">{n}</p>
          ))}
          <div className={`bloques ${c.bloques.length > 1 ? 'varios' : c.notas.length !== 1 ? 'solo' : ''}`}>
            {c.bloques.map((b, n) => (
              <div key={b.titulo ?? n}>
                {b.titulo && (
                  <h3 className="text-xl font-bold mb-1">
                    {b.titulo} <span className="font-medium">· {b.precio}</span>
                  </h3>
                )}
                <ul className={`lista-incluye ${b.titulo ? 'mt-4' : ''}`}>
                  {b.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          </div>
        </section>

        <section id="s-no-entra" aria-labelledby="no-entra" className="seccion partida">
          <h2 id="no-entra" className="titulo mb-5 lg:mb-0">{e.noEntra}</h2>
          <p className="text-base leading-relaxed text-claridad/80 text-pretty">{servicio.noEntra?.[idioma] ?? t.pricing.not_included.desc}</p>
        </section>

        {trabajo && (
          <section id="s-funcionando" aria-labelledby="funcionando" className="seccion grid gap-8 md:grid-cols-2 lg:grid-cols-[28rem_1fr] lg:gap-20 md:items-center">
            <Image
              src={trabajo.imagen(idioma)}
              alt={trabajo.textos[idioma].alt}
              width={ANCHO_CAPTURA}
              height={ALTO_CAPTURA}
              loading="lazy"
              unoptimized
              sizes="(min-width: 768px) 40vw, 100vw"
              className="w-full h-auto"
            />
            <div>
              <h2 id="funcionando" className="titulo mb-4">{e.funcionando}</h2>
              <p className="text-lg leading-relaxed text-claridad/90 text-pretty">{trabajo.textos[idioma].linea}</p>
              {trabajo.textos[idioma].linea2 && (
                <p className="mt-4 text-lg leading-relaxed text-claridad/90 text-pretty">{trabajo.textos[idioma].linea2}</p>
              )}
              {(trabajo.id === 'demo' || trabajo.id === 'argen' || trabajo.id === 'peluqueria') && (
                <a href={trabajo.href(idioma)} className="mt-5 inline-block font-semibold text-claridad underline underline-offset-[6px] decoration-innovacion hover:decoration-claridad">
                  {trabajo.textos[idioma].enlace}
                </a>
              )}
              {trabajo.textos[idioma].nota && <p className="mt-2 text-base text-claridad/75">{trabajo.textos[idioma].nota}</p>}
            </div>
          </section>
        )}

        {gremiosDeServicio(servicio.id, idioma).length > 0 && (
          <nav aria-labelledby="sectores" className="enlaces">
            <h2 id="sectores" className="text-sm font-bold text-innovacion mb-4">{e.sectores}</h2>
            <ul className="flex flex-col sm:flex-row gap-3 sm:gap-8">
              {gremiosDeServicio(servicio.id, idioma).map((g) => (
                <li key={g.id}>
                  <a href={rutaGremio(g, idioma)} className="font-semibold text-claridad underline underline-offset-[6px] decoration-claridad/40 hover:decoration-innovacion">
                    {g.textos[idioma]!.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <section aria-labelledby="preguntas" className="seccion partida">
          <h2 id="preguntas" className="titulo mb-8 lg:mb-0">{e.preguntas}</h2>
          <div className="preguntas flex flex-col divide-y border-y">
            {servicio.faqs.map((q) => (
              <details key={q} id={q} className="group py-5 scroll-mt-28">
                <summary className="flex cursor-pointer list-none items-start gap-4 text-lg font-semibold leading-snug text-claridad [&::-webkit-details-marker]:hidden">
                  {t.faq[q].q}
                  <span aria-hidden="true" className="order-first w-4 flex-none text-center text-innovacion text-2xl leading-none transition-transform duration-200 ease-out group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 pl-8 text-base leading-relaxed text-claridad/85 text-pretty">{t.faq[q].a}</p>
              </details>
            ))}
          </div>
        </section>

        <nav aria-labelledby="otros" className="enlaces">
          <h2 id="otros" className="text-sm font-bold text-innovacion mb-4">{e.otros}</h2>
          <ul className="flex flex-col sm:flex-row gap-3 sm:gap-8">
            {vecinos.map((v) => (
              <li key={v.id}>
                <a href={rutaServicio(v, idioma)} className="font-semibold text-claridad underline underline-offset-[6px] decoration-claridad/40 hover:decoration-innovacion">
                  {contenidoServicio(v, idioma).titulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <BloqueCierre idioma={idioma} pregunta={servicio.cierre[idioma]} hoja />
      </main>

      <PieFamilias idioma={idioma} derechos={t.cierre.derechos} />

      {/* TesS tambien aqui: el catalogo dice «Pruébala: es TesS, la tienes en la esquina de la pantalla». */}
      <ChatWidget lng={idioma} trasBajar />
    </div>
  );
}
