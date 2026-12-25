import type { Metadata } from 'next';
import { dictionaries, type Locale } from '../../../../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../../../../lib/reserva';
import { BloqueCierre, ID_BLOQUE_CIERRE } from '../../../../components/BloqueCierre';
import { BarraContactoMovil } from '../../../../components/BarraContactoMovil';
import { ChatWidget } from '../../../../components/ChatWidget';
import { GREMIOS, precioExplicado, rutaGremio } from '../../../../data/gremios';
import { ETIQUETAS_PUEBLO, PRECIO_PUEBLO, PUEBLOS, type Pueblo, SERVICIOS_PUEBLO, rutaPueblo } from '../../../../data/pueblos';
import { ETIQUETAS_SERVICIO, SERVICIOS, contenidoServicio, rutaServicio } from '../../../../data/servicios';
import { PieFamilias } from './PieFamilias';
import { CabeceraPaginas } from '../../../../components/CabeceraPaginas';
import { Haces } from '../../../../components/portada/Haces';
import '../../../../components/portada/base.css';
import '../../../../components/portada/paginas.css';

// La pagina de pueblo (UX/UI, «Pagina de pueblo»): «Teselar en X» con la cercania real → como estan sus negocios (cifras
// agregadas, sin nombrar a nadie) → que se hace para ellos (gremios y servicios) → idiomas → bloque de cierre. Existe en los
// tres idiomas (W4), asi que el selector de idioma siempre lleva a la misma pagina.
const BASE_URL = 'https://www.teselarsoftware.com';
const IDIOMAS: Locale[] = ['es', 'ca', 'en'];

export function metadatosPueblo(p: Pueblo, idioma: Locale): Metadata {
  const tx = p.textos[idioma];
  const url = `${BASE_URL}${rutaPueblo(p, idioma)}`;
  const titulo = `${tx.titulo} | Teselar Software`;
  return {
    title: titulo,
    description: tx.descripcion,
    alternates: { canonical: url, languages: Object.fromEntries(IDIOMAS.map((l) => [l, `${BASE_URL}${rutaPueblo(p, l)}`])) },
    openGraph: {
      type: 'website', url, title: titulo, description: tx.descripcion, siteName: 'Teselar Software',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Teselar Software' }],
    },
    twitter: { card: 'summary_large_image', title: titulo, description: tx.descripcion, images: ['/og-image.png'] },
  };
}

export function PaginaPueblo({ pueblo, idioma }: { pueblo: Pueblo; idioma: Locale }) {
  const t = dictionaries[idioma];
  const tx = pueblo.textos[idioma];
  const e = ETIQUETAS_PUEBLO[idioma];
  const es = ETIQUETAS_SERVICIO[idioma];
  const url = `${BASE_URL}${rutaPueblo(pueblo, idioma)}`;
  const gremios = GREMIOS.filter((g) => rutaGremio(g, idioma));
  const servicios = SERVICIOS_PUEBLO.map((id) => SERVICIOS.find((s) => s.id === id)!);
  const vecinos = PUEBLOS.filter((p) => p.id !== pueblo.id);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Place',
        '@id': `${url}#lugar`,
        name: tx.nombre,
        geo: { '@type': 'GeoCoordinates', latitude: pueblo.geo.lat, longitude: pueblo.geo.lon },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: es.inicio, item: `${BASE_URL}/${idioma}` },
          { '@type': 'ListItem', position: 2, name: tx.nombre, item: url },
        ],
      },
    ],
  };

  const enlace = 'text-lg md:text-xl font-semibold underline underline-offset-[6px]';

  return (
    <div className="portada familia min-h-screen bg-[#031622] text-claridad font-sans antialiased selection:bg-innovacion selection:text-[#031622]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* El menu de la web, como en la portada (ADR-126, addenda del 18/12, A) */}
      <CabeceraPaginas
        idioma={idioma}
        fija
        idiomas={
            <nav aria-label="Idioma" className="flex gap-3 text-sm font-semibold">
              {IDIOMAS.map((l) => (
                <a
                  key={l}
                  href={rutaPueblo(pueblo, l)}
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
        <section id="entrada">
          <Haces de="llega" />
          <nav aria-label={e.zona} className="text-sm text-claridad/70">
            <ol className="flex flex-wrap gap-x-2">
              <li><a href={`/${idioma}`} className="hover:text-innovacion">{es.inicio}</a> ›</li>
              <li aria-current="page" className="text-claridad/90">{tx.nombre}</li>
            </ol>
          </nav>
          <h1 className="titular-frase">
            {tx.titulo}
          </h1>
          <p className="mt-6 text-xl md:text-2xl leading-relaxed text-claridad/90 max-w-[58ch] text-pretty">{tx.entradilla}</p>
        </section>

        <section aria-labelledby="como" className="con-destino">
          <Haces de="destino" />
          <h2 id="como" className="antes titulo">{tx.comoTitulo}</h2>
          <div className="hoja hoja-destino flex flex-col gap-5">
            {tx.como.map((parrafo) => (
              <p key={parrafo.slice(0, 24)} className="text-lg leading-relaxed text-pretty">{parrafo}</p>
            ))}
            <p className="text-sm leading-relaxed text-pretty">{tx.fuente}</p>
          </div>
        </section>

        <section aria-labelledby="hace" className="con-luz">
          <h2 id="hace" className="titulo">{e.hace(tx.nombre)}</h2>
          <div className="hoja hoja-doble">
            <nav aria-labelledby="hace-sectores">
              <h3 id="hace-sectores" className="rotulo text-sm font-bold mb-4">{e.sectores}</h3>
              <ul className="flex flex-col gap-3">
                {gremios.map((g) => (
                  <li key={g.id}><a href={rutaGremio(g, idioma)} className={enlace}>{g.textos[idioma]!.nombre}</a></li>
                ))}
              </ul>
            </nav>
            <nav aria-labelledby="hace-servicios">
              <h3 id="hace-servicios" className="rotulo text-sm font-bold mb-4">{e.servicios}</h3>
              <ul className="flex flex-col gap-4">
                {servicios.map((s) => {
                  const c = contenidoServicio(s, idioma);
                  return (
                    <li key={s.id}>
                      <a href={rutaServicio(s, idioma)} className={enlace}>{c.titulo}</a>
                      {/* La misma frase de precio que en las paginas de gremio (ensayo del 18/12: la horquilla de citas no se entendia) */}
                      <p className="mt-1 text-base max-w-[60ch] text-pretty">{PRECIO_PUEBLO[s.id]?.[idioma] ?? precioExplicado(s.id, idioma) ?? `${c.precio} ${es.iva}`}</p>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </section>

        <section aria-labelledby="idiomas" className="seccion partida">
          <h2 id="idiomas" className="titulo mb-6 lg:mb-0">{e.idiomasTitulo}</h2>
          <div>
          <p className="text-lg leading-relaxed text-claridad/90 max-w-[62ch] text-pretty">{e.idiomas}</p>
          <p className="mt-6 text-base text-claridad/75 text-pretty">
            {e.zona}:{' '}
            {vecinos.map((v, n) => (
              <span key={v.id}>
                {n > 0 && ' · '}
                <a href={rutaPueblo(v, idioma)} className="font-semibold text-claridad underline underline-offset-4 decoration-claridad/50 hover:decoration-claridad">
                  {/* Sin espacios que partan el nombre del pueblo (detector de Impeccable, 18/12: «Mar» solo en la ultima linea) */}
                  {v.textos[idioma].titulo.replace(/ /g, '\u00a0')}
                </a>
              </span>
            ))}
          </p>
          </div>
        </section>

        <BloqueCierre idioma={idioma} pregunta={tx.cierre} hoja />
      </main>

      <PieFamilias idioma={idioma} derechos={t.cierre.derechos} />

      <ChatWidget lng={idioma} trasBajar />
      <BarraContactoMovil href={RESERVA_DIAGNOSTICO} texto={t.leads.sticky_cta_long} idCierre={ID_BLOQUE_CIERRE} huecoChat />
    </div>
  );
}
