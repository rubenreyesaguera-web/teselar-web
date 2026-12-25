import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dictionaries, type Locale } from '../../../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../../../lib/reserva';
import { BloqueCierre, ID_BLOQUE_CIERRE } from '../../../components/BloqueCierre';
import { BarraContactoMovil } from '../../../components/BarraContactoMovil';
import { ChatWidget } from '../../../components/ChatWidget';
import {
  ETIQUETAS_GLOSARIO, FAMILIA_GLOSARIO, GLOSARIO, GRUPOS, IDIOMAS_GLOSARIO, type IdiomaGlosario, esIdiomaGlosario,
  rutaIndiceGlosario, rutaTermino,
} from '../../../data/glosario';
import { ETIQUETAS_SERVICIO } from '../../../data/servicios';
import { PieFamilias } from './[slug]/PieFamilias';
import { CabeceraPaginas } from '../../../components/CabeceraPaginas';
import '../../../components/portada/base.css';
import '../../../components/portada/paginas.css';

// El indice del glosario (UX/UI, «Glosario»): los terminos agrupados por para que sirven, cada uno con su entradilla. Es la
// unica pagina de familia sin slug: cualquier otra combinacion da 404 (`dynamicParams = false`).
const BASE_URL = 'https://www.teselarsoftware.com';

export const dynamicParams = false;

export function generateStaticParams() {
  return IDIOMAS_GLOSARIO.map((lng) => ({ lng, familia: FAMILIA_GLOSARIO[lng] }));
}

type Params = Promise<{ lng: string; familia: string }>;

async function resolver(params: Params): Promise<IdiomaGlosario> {
  const { lng, familia } = await params;
  if (!esIdiomaGlosario(lng as Locale) || FAMILIA_GLOSARIO[lng as IdiomaGlosario] !== familia) notFound();
  return lng as IdiomaGlosario;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const idioma = await resolver(params);
  const e = ETIQUETAS_GLOSARIO[idioma];
  const url = `${BASE_URL}${rutaIndiceGlosario(idioma)}`;
  return {
    title: `${e.tituloIndice} | Teselar Software`,
    description: e.descripcionIndice,
    alternates: { canonical: url, languages: Object.fromEntries(IDIOMAS_GLOSARIO.map((l) => [l, `${BASE_URL}${rutaIndiceGlosario(l)}`])) },
    openGraph: {
      type: 'website', url, title: e.tituloIndice, description: e.descripcionIndice, siteName: 'Teselar Software',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Teselar Software' }],
    },
  };
}

export default async function IndiceGlosario({ params }: { params: Params }) {
  const idioma = await resolver(params);
  const t = dictionaries[idioma];
  const e = ETIQUETAS_GLOSARIO[idioma];
  const es = ETIQUETAS_SERVICIO[idioma];
  const url = `${BASE_URL}${rutaIndiceGlosario(idioma)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: es.inicio, item: `${BASE_URL}/${idioma}` },
      { '@type': 'ListItem', position: 2, name: e.glosario, item: url },
    ],
  };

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
                  href={l === 'en' ? '/en' : rutaIndiceGlosario(l)}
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
            <li aria-current="page" className="text-claridad/90">{e.glosario}</li>
          </ol>
        </nav>

        <section className="pt-6 md:pt-8 pb-12 md:pb-16">
          <h1 className="text-[2.1rem] leading-[1.08] md:text-5xl md:leading-[1.05] font-bold tracking-tight text-balance max-w-[24ch]">
            {e.tituloIndice}
          </h1>
          <p className="mt-6 text-xl md:text-2xl leading-relaxed text-claridad/90 max-w-[58ch] text-pretty">{e.entradillaIndice}</p>
        </section>

        {GRUPOS.map((g) => (
          <section key={g} aria-labelledby={`grupo-${g}`} className="py-12 md:py-16 border-t border-claridad/10">
            <h2 id={`grupo-${g}`} className="text-3xl md:text-4xl font-bold tracking-tight mb-8">{e.grupos[g]}</h2>
            <ul className="grid gap-8 md:grid-cols-2">
              {GLOSARIO.filter((term) => term.grupo === g).map((term) => (
                <li key={term.id}>
                  <a href={rutaTermino(term, idioma)} className="text-lg md:text-xl font-semibold text-claridad underline underline-offset-[6px] decoration-innovacion/50 hover:decoration-innovacion">
                    {term.textos[idioma].nombre}
                  </a>
                  <p className="mt-2 text-base leading-relaxed text-claridad/75 max-w-[48ch] text-pretty">{term.textos[idioma].entradilla}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <BloqueCierre idioma={idioma} pregunta={e.cierre} />
      </main>

      <PieFamilias idioma={idioma} derechos={t.cierre.derechos} />

      <ChatWidget lng={idioma} trasBajar />
      <BarraContactoMovil href={RESERVA_DIAGNOSTICO} texto={t.leads.sticky_cta_long} idCierre={ID_BLOQUE_CIERRE} huecoChat />
    </div>
  );
}
