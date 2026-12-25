import React from 'react';
import '../../index.css';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dictionaries } from '../../i18n/dictionaries';
import { Space_Grotesk } from 'next/font/google';
import Contador from '../../components/estadisticas/Contador';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

interface Props {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}

// Las tres portadas se generan al compilar. Sin esto la ruta [lng] era dinamica, y Next 15
// envia los metadatos de una ruta dinamica por streaming: title, description, canonical y
// los og: acababan en el <body> para navegadores y para Googlebot (solo los previsualizadores
// de enlaces los recibian en el <head>). Lighthouse decia que no habia meta description
// aunque existiera. Estaticas, los metadatos van en el <head> para todo el mundo y la pagina
// se sirve desde la cache en vez de renderizarse en cada visita.
export function generateStaticParams() {
  return [{ lng: 'es' }, { lng: 'ca' }, { lng: 'en' }];
}

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
  const { lng } = await params;
  const t = dictionaries[lng as 'es' | 'ca' | 'en'] || dictionaries.en;
  const baseUrl = 'https://www.teselarsoftware.com';

  // Custom metadata based on current language
  const keywordsMap = {
    es: ['inteligencia artificial para empresas Lloret de Mar', 'software a medida Lloret de Mar', 'automatizaciones Costa Brava', 'gestión de técnicos y avisos', 'citas por WhatsApp', 'programas a medida Girona', 'IA', 'Teselar Software'],
    ca: ['intel·ligència artificial per a empreses Lloret de Mar', 'programari a mida Lloret de Mar', 'automatitzacions Costa Brava', 'gestió de tècnics i avisos', 'cites per WhatsApp', 'programes a mida Girona', 'IA', 'Teselar Software'],
    en: ['AI for businesses Lloret de Mar', 'custom software Lloret de Mar', 'automation Costa Brava', 'field service management', 'WhatsApp appointment booking', 'custom software Girona', 'AI', 'Teselar Software']
  };

  const titlesMap = {
    es: 'IA y Software a Medida en Lloret de Mar | Teselar Software',
    ca: 'IA i Programari a Mida a Lloret de Mar | Teselar Software',
    en: 'AI & Custom Software in Lloret de Mar | Teselar Software'
  };

  const META_DESC = (t.hero as { meta_description?: string }).meta_description ?? t.hero.subtitle;
  const currentKeywords = keywordsMap[lng as 'es' | 'ca' | 'en'] || keywordsMap.en;
  const currentTitle = titlesMap[lng as 'es' | 'ca' | 'en'] || titlesMap.en;

  return {
    metadataBase: new URL(baseUrl),
    title: currentTitle,
    // Separada del subtitulo a proposito: el subtitulo puede explayarse, pero Google
    // corta la descripcion sobre los 155-160 caracteres.
    description: META_DESC,
    keywords: currentKeywords,
    authors: [{ name: 'Teselar Software' }],
    creator: 'Teselar Software',
    publisher: 'Teselar Software',
    alternates: {
      canonical: `${baseUrl}/${lng}`,
      languages: {
        'es-ES': `${baseUrl}/es`,
        'ca-ES': `${baseUrl}/ca`,
        'en-US': `${baseUrl}/en`,
        // La raiz redirige segun el idioma del navegador: es la x-default (Search Console, 21/12).
        'x-default': `${baseUrl}/`,
      },
    },
    openGraph: {
      type: 'website',
      locale: lng === 'ca' ? 'ca_ES' : lng === 'es' ? 'es_ES' : 'en_US',
      url: `${baseUrl}/${lng}`,
      title: currentTitle,
      description: META_DESC,
      siteName: 'Teselar Software',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: 'Teselar Software — La pieza que encaja',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: currentTitle,
      description: META_DESC,
      images: ['/og-image.png'],
    },
    icons: {
      icon: '/favicon.svg',
      apple: '/apple-touch-icon.png',
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { lng } = await params;
  // El middleware deja pasar las rutas con punto (ficheros), y las que no existen caen aqui con el fichero por idioma:
  // `/favicon.png` daba 500 y `/foo.txt/legal/privacidad`, 200. Un idioma que no es de la web es un 404 (24/12).
  if (!Object.hasOwn(dictionaries, lng)) notFound();
  const locale = (['es', 'ca', 'en'] as const).includes(lng as 'es' | 'ca' | 'en') ? (lng as 'es' | 'ca' | 'en') : 'en';
  const t = dictionaries[locale];
  const baseUrl = 'https://www.teselarsoftware.com';

  // Identificadores estables del grafo (permiten referenciar entidades entre sí con @id,
  // en vez de repetir los datos — así un LLM/crawler entiende que la Organization, el
  // WebSite y el ProfessionalService son la misma empresa vista desde tres ángulos)
  const organizationId = `${baseUrl}/#organization`;
  const websiteId = `${baseUrl}/#website`;
  const localBusinessId = `${baseUrl}/#localbusiness`;
  // Persona con @id propio (W8b, fase 1, tramo 6): nombre y papel de fundador, trabajando para la Organization. Sin
  // `sameAs` a perfiles personales: la marca es Teselar; los perfiles que se enlazan son los suyos, en la Organization.
  const founderId = `${baseUrl}/#founder`;

  const serviceIds = ['s1', 's9', 's2', 's3', 's6', 's5', 's7', 's8', 's4'] as const;
  const faqIds = ['q1', 'q20', 'q14', 'q2', 'q3', 'q16', 'q17', 'q18', 'q19', 'q4', 'q21', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13', 'q15'] as const;

  // Grafo de datos estructurados (GEO/AEO): sustituye al único ProfessionalService previo.
  // Fuente de verdad: la misma copia trilingüe de src/i18n/dictionaries.ts que ve el usuario
  // en pantalla (servicios en #services, preguntas en #faq), así nunca se desincroniza.
  const jsonLdGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: 'Teselar Software',
        url: baseUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/isotipo-512.png`,
          width: 512,
          height: 512,
        },
        image: `${baseUrl}/isotipo-512.png`,
        email: 'info@teselarsoftware.com',
        telephone: '+34653232735',
        founder: { '@id': founderId },
        // TODO: añadir la ficha de Google Business en cuanto exista — ver ADR-009 del
        // Segundo Cerebro. (GitHub no se incluye: la cuenta no tiene repos públicos.)
        sameAs: [
          'https://www.linkedin.com/company/teselarsoftware/',
          'https://www.instagram.com/teselarsoftware/',
        ],
        knowsLanguage: ['es', 'ca', 'en'],
        areaServed: ['Lloret de Mar', 'Blanes', 'Tossa de Mar', 'Girona', 'Costa Brava'],
      },
      {
        '@type': 'Person',
        '@id': founderId,
        name: 'Rubén Reyes',
        jobTitle: { es: 'Fundador', ca: 'Fundador', en: 'Founder' }[locale],
        worksFor: { '@id': organizationId },
        knowsLanguage: ['es', 'ca', 'en'],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: baseUrl,
        name: 'Teselar Software',
        inLanguage: lng,
        publisher: { '@id': organizationId },
      },
      {
        '@type': 'ProfessionalService',
        '@id': localBusinessId,
        name: 'Teselar Software',
        // En el idioma de la pagina (20/10): antes iba fijo en castellano tambien en /ca y /en.
        description: (t.hero as { meta_description?: string }).meta_description ?? t.hero.subtitle,
        url: `${baseUrl}/${lng}`,
        parentOrganization: { '@id': organizationId },
        email: 'info@teselarsoftware.com',
        telephone: '+34653232735',
        priceRange: '150€ - 15.930€',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Lloret de Mar',
          addressRegion: 'Girona',
          addressCountry: 'ES',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 41.6995,
          longitude: 2.8458,
        },
        areaServed: ['Lloret de Mar', 'Blanes', 'Tossa de Mar', 'Girona', 'Costa Brava'],
        knowsLanguage: ['es', 'ca', 'en'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${t.services.title} · Teselar Software`,
          itemListElement: serviceIds.map((id) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: t.services[id].title.replace(/^\d+\.\s*/, ''),
              description: t.services[id].ideal,
            },
            priceSpecification: {
              '@type': 'PriceSpecification',
              price: t.services[id].price,
              priceCurrency: 'EUR',
              valueAddedTaxIncluded: false,
            },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${baseUrl}/${lng}#faq`,
        mainEntity: faqIds.map((id) => ({
          '@type': 'Question',
          name: t.faq[id].q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: t.faq[id].a,
          },
        })),
      },
    ],
  };

  return (
    <html lang={lng} className={`${spaceGrotesk.variable} scroll-smooth`}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
        />
      </head>
      <body className="min-h-screen bg-teselar-dark text-claridad font-sans antialiased selection:bg-innovacion selection:text-teselar-dark">
        {children}
        <Contador />
      </body>
    </html>
  );
}
