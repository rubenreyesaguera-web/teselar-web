import type { Metadata } from 'next';
import { dictionaries } from '../../../../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../../../../lib/reserva';
import { BloqueCierre, ID_BLOQUE_CIERRE } from '../../../../components/BloqueCierre';
import { BarraContactoMovil } from '../../../../components/BarraContactoMovil';
import { ChatWidget } from '../../../../components/ChatWidget';
import {
  ETIQUETAS_GLOSARIO, IDIOMAS_GLOSARIO, type IdiomaGlosario, type Termino, descripcionTermino, rutaIndiceGlosario, rutaTermino,
  terminoPorId,
} from '../../../../data/glosario';
import { ETIQUETAS_SERVICIO, SERVICIOS, contenidoServicio, rutaServicio } from '../../../../data/servicios';
import { precioExplicado } from '../../../../data/gremios';
import { PRECIO_PUEBLO } from '../../../../data/pueblos';
import { PieFamilias } from './PieFamilias';
import { CabeceraPaginas } from '../../../../components/CabeceraPaginas';
import '../../../../components/portada/base.css';
import '../../../../components/portada/paginas.css';

// La pagina de un termino del glosario (PRD, «Plantillas fijas»: articulo): titulo «X: que es y para que sirve», entradilla
// que ya contesta, apartados que son preguntas (h2), un ejemplo de un negocio de aqui, sus servicios, dos terminos mas, las
// fuentes con fecha si es legal o fiscal, y el bloque de cierre. Solo en es y ca (W4): la opcion EN lleva a la portada en ingles.
const BASE_URL = 'https://www.teselarsoftware.com';

export function metadatosTermino(t: Termino, idioma: IdiomaGlosario): Metadata {
  const tx = t.textos[idioma];
  const url = `${BASE_URL}${rutaTermino(t, idioma)}`;
  const titulo = `${tx.titulo} | Teselar Software`;
  const descripcion = descripcionTermino(t, idioma);
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: url, languages: Object.fromEntries(IDIOMAS_GLOSARIO.map((l) => [l, `${BASE_URL}${rutaTermino(t, l)}`])) },
    openGraph: {
      type: 'article', url, title: titulo, description: descripcion, siteName: 'Teselar Software',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Teselar Software' }],
    },
    twitter: { card: 'summary_large_image', title: titulo, description: descripcion, images: ['/og-image.png'] },
  };
}

export function PaginaTermino({ termino, idioma }: { termino: Termino; idioma: IdiomaGlosario }) {
  const t = dictionaries[idioma];
  const tx = termino.textos[idioma];
  const e = ETIQUETAS_GLOSARIO[idioma];
  const es = ETIQUETAS_SERVICIO[idioma];
  const url = `${BASE_URL}${rutaTermino(termino, idioma)}`;
  const servicios = termino.servicios.map((id) => SERVICIOS.find((s) => s.id === id)!);
  const relacionados = termino.relacionados.map((id) => terminoPorId(id)!);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#articulo`,
        headline: tx.titulo,
        description: descripcionTermino(termino, idioma),
        inLanguage: idioma,
        url,
        author: { '@id': `${BASE_URL}/#founder` },
        publisher: { '@id': `${BASE_URL}/#organization` },
        datePublished: '2026-12-18',
        about: tx.nombre,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: es.inicio, item: `${BASE_URL}/${idioma}` },
          { '@type': 'ListItem', position: 2, name: e.glosario, item: `${BASE_URL}${rutaIndiceGlosario(idioma)}` },
          { '@type': 'ListItem', position: 3, name: tx.nombre, item: url },
        ],
      },
    ],
  };

  const enlace = 'text-lg md:text-xl font-semibold text-claridad underline underline-offset-[6px] decoration-innovacion/50 hover:decoration-innovacion';

  return (
    <div className="portada lectura min-h-screen text-claridad font-sans antialiased selection:bg-innovacion selection:text-[#031622]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* El menu de la web, como en la portada (ADR-126, addenda del 18/12, A) */}
      <CabeceraPaginas
        idioma={idioma}
        fija
        idiomas={
            <nav aria-label="Idioma" className="flex gap-3 text-sm font-semibold">
              {(['es', 'ca', 'en'] as const).map((l) => (
                <a
                  key={l}
                  href={l === 'en' ? '/en' : rutaTermino(termino, l)}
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

      <main className="mx-auto max-w-5xl px-5 md:px-8">
        <nav aria-label={e.glosario} className="pt-10 md:pt-14 text-sm text-claridad/70">
          <ol className="flex flex-wrap gap-x-2">
            <li><a href={`/${idioma}`} className="hover:text-innovacion">{es.inicio}</a> ›</li>
            <li><a href={rutaIndiceGlosario(idioma)} className="hover:text-innovacion">{e.glosario}</a> ›</li>
            <li aria-current="page" className="text-claridad/90">{tx.nombre}</li>
          </ol>
        </nav>

        <article>
          <header className="pt-6 md:pt-8 pb-12 md:pb-16">
            <h1 className="text-[2.1rem] leading-[1.08] md:text-5xl md:leading-[1.05] font-bold tracking-tight text-balance max-w-[24ch]">
              {tx.titulo}
            </h1>
            <p className="mt-6 text-xl md:text-2xl leading-relaxed text-claridad/90 max-w-[58ch] text-pretty">{tx.entradilla}</p>
          </header>

          <div className="py-12 md:py-16 border-t border-claridad/10 flex flex-col gap-10 max-w-[62ch]">
            {tx.apartados.map((a) => (
              <section key={a.q}>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4 text-balance">{a.q}</h2>
                <p className="text-lg leading-relaxed text-claridad/90 text-pretty">{a.a}</p>
              </section>
            ))}
            <aside aria-label={e.ejemplo} className="rounded-lg bg-teselar p-6">
              <h2 className="text-sm font-bold text-innovacion mb-3">{e.ejemplo}</h2>
              <p className="text-lg leading-relaxed text-claridad/95 text-pretty">{tx.ejemplo}</p>
            </aside>
            {/* Lo que ofrece Teselar, aparte y firmado (Ruben, 18/12, la B) */}
            {tx.mio && (
              <aside aria-labelledby="mio" className="rounded-lg border border-innovacion/40 p-6">
                <h2 id="mio" className="text-sm font-bold text-innovacion mb-3">{e.mio}</h2>
                <p className="text-lg leading-relaxed text-claridad/90 text-pretty">{tx.mio}</p>
              </aside>
            )}
            {termino.fuentes && (
              <section aria-labelledby="fuentes">
                <h2 id="fuentes" className="text-sm font-bold text-claridad/80 mb-3">{e.fuentes}</h2>
                <ul className="flex flex-col gap-2 text-sm text-claridad/75">
                  {termino.fuentes.map((f) => (
                    <li key={f.url}>
                      <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 decoration-claridad/40 hover:decoration-claridad">{f.texto}</a>
                      {`, ${e.consultada} ${f.consultada.split('-').reverse().join('/')}`}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </article>

        <section aria-labelledby="sirve" className="py-12 md:py-16 border-t border-claridad/10 grid gap-10 md:grid-cols-2">
          <nav aria-labelledby="sirve">
            <h2 id="sirve" className="text-sm font-bold text-innovacion mb-4">{e.servicios}</h2>
            <ul className="flex flex-col gap-4">
              {servicios.map((s) => {
                const c = contenidoServicio(s, idioma);
                return (
                  <li key={s.id}>
                    <a href={rutaServicio(s, idioma)} className={enlace}>{c.titulo}</a>
                    {/* El precio, como en gremios y pueblos (ensayo del glosario, 18/12: la descripcion larga del catalogo liaba y ocho de quince preguntaban cuanto cuesta) */}
                    <p className="mt-1 text-base text-claridad/75 max-w-[48ch] text-pretty">{PRECIO_PUEBLO[s.id]?.[idioma] ?? precioExplicado(s.id, idioma) ?? `${c.precio} ${es.iva}`}</p>
                  </li>
                );
              })}
            </ul>
          </nav>
          <nav aria-labelledby="otras">
            <h2 id="otras" className="text-sm font-bold text-innovacion mb-4">{e.terminos}</h2>
            <ul className="flex flex-col gap-4">
              {relacionados.map((r) => (
                <li key={r.id}>
                  <a href={rutaTermino(r, idioma)} className={enlace}>{r.textos[idioma].nombre}</a>
                </li>
              ))}
              <li><a href={rutaIndiceGlosario(idioma)} className="text-base text-claridad/80 underline underline-offset-4 decoration-claridad/40 hover:decoration-claridad">{e.glosario}</a></li>
            </ul>
          </nav>
        </section>

        <BloqueCierre idioma={idioma} pregunta={e.cierre} />
      </main>

      <PieFamilias idioma={idioma} derechos={t.cierre.derechos} />

      <ChatWidget lng={idioma} trasBajar />
      <BarraContactoMovil href={RESERVA_DIAGNOSTICO} texto={t.leads.sticky_cta_long} idCierre={ID_BLOQUE_CIERRE} huecoChat />
    </div>
  );
}
