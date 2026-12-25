import type { Metadata } from 'next';
import { Comprobacion } from './Comprobacion';
import { BloqueCierre, ID_BLOQUE_CIERRE } from '../../../../components/BloqueCierre';
import { BarraContactoMovil } from '../../../../components/BarraContactoMovil';
import { dictionaries } from '../../../../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../../../../lib/reserva';
import { TEXTOS, SLUG, idiomaValido } from '../../../../data/cuandoAlgoFalla';
import { CabeceraPaginas } from '../../../../components/CabeceraPaginas';
import '../../../../components/portada/base.css';
import '../../../../components/portada/paginas.css';
import { IdiomasMismaRuta } from '../../../../components/IdiomasMismaRuta';

const BASE_URL = 'https://www.teselarsoftware.com';

// A diferencia de los cinco recursos de julio (noindex), esta página hace también de artículo para quien busca en
// Google «copia de seguridad», «mi página web no funciona» o «copia de seguridad whatsapp empresa» (doc 06, cuarto vídeo
// de Romuald, idea 4: la página de cada recurso nuevo hace de artículo, en los tres idiomas).
export function generateStaticParams() {
  return [{ lng: 'es' }, { lng: 'ca' }, { lng: 'en' }];
}

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
  const { lng } = await params;
  const t = TEXTOS[idiomaValido(lng)];
  const url = `${BASE_URL}/${lng}/recursos/${SLUG}`;
  const titulo = `${t.titulo} | Teselar Software`;
  return {
    title: titulo,
    description: t.descripcion,
    alternates: {
      canonical: url,
      languages: {
        es: `${BASE_URL}/es/recursos/${SLUG}`,
        ca: `${BASE_URL}/ca/recursos/${SLUG}`,
        en: `${BASE_URL}/en/recursos/${SLUG}`,
      },
    },
    openGraph: {
      type: 'article',
      url,
      title: t.titulo,
      description: t.descripcion,
      siteName: 'Teselar Software',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Teselar Software' }],
    },
    twitter: { card: 'summary_large_image', title: t.titulo, description: t.descripcion, images: ['/og-image.png'] },
  };
}

export default async function CuandoAlgoFallaPage({ params }: { params: Promise<{ lng: string }> }) {
  const { lng } = await params;
  const idioma = idiomaValido(lng);
  const t = TEXTOS[idioma];

  return (
    <div className="portada lectura min-h-screen text-claridad font-sans antialiased selection:bg-innovacion selection:text-[#031622]">
      {/* El menu de la web, como en el resto de paginas publicas (ADR-126, addenda del 18/12) */}
      <CabeceraPaginas idioma={idioma} fija idiomas={<IdiomasMismaRuta idioma={idioma} />} />

      <main className="mx-auto max-w-5xl px-5 md:px-8">
        <section className="pt-14 md:pt-20 pb-10 md:pb-14 grid gap-8 md:grid-cols-[1.35fr_1fr] md:items-end">
          <h1 className="text-[2.35rem] leading-[1.05] md:text-6xl md:leading-[1.02] font-bold tracking-tight text-balance">
            {t.titulo.split(':')[0]}
            <span className="block mt-3 text-xl md:text-2xl font-medium leading-snug text-innovacion">
              {t.titulo.split(':').slice(1).join(':').trim()}
            </span>
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-claridad/90 max-w-[34ch] text-pretty">{t.entradilla}</p>
        </section>

        <Comprobacion idioma={idioma} />

        <section aria-labelledby="detras" className="py-20 md:py-28 border-t border-claridad/10 mt-20 md:mt-28">
          <h2 id="detras" className="text-3xl md:text-4xl font-bold tracking-tight mb-10 md:mb-14 max-w-[22ch] text-balance">
            {t.articuloTitulo}
          </h2>
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {t.articulo.map((a) => (
              <article key={a.titulo}>
                <h3 className="text-xl font-bold leading-snug mb-3 text-balance">{a.titulo}</h3>
                <p className="text-base md:text-[1.0625rem] leading-relaxed text-claridad/85 text-pretty">{a.texto}</p>
              </article>
            ))}
          </div>
        </section>

        <BloqueCierre idioma={idioma} pregunta={t.cierrePregunta} />
      </main>

      <footer className="border-t border-claridad/10">
        <div className="mx-auto max-w-5xl px-5 md:px-8 py-8 flex flex-col md:flex-row gap-3 justify-between text-sm text-claridad/70">
          <a href={`/${idioma}`} className="hover:text-innovacion transition-colors">teselarsoftware.com</a>
          <a href={`/${idioma}/legal/privacidad`} className="hover:text-innovacion transition-colors">
            {t.puerta.consentimientoEnlace}
          </a>
        </div>
      </footer>

      <BarraContactoMovil href={RESERVA_DIAGNOSTICO} texto={dictionaries[idioma].leads.sticky_cta_long} idCierre={ID_BLOQUE_CIERRE} />
    </div>
  );
}
