import type { ReactNode } from 'react';
import { CabeceraPaginas } from '../../../components/CabeceraPaginas';
import { IdiomasMismaRuta } from '../../../components/IdiomasMismaRuta';
import type { Locale } from '../../../i18n/dictionaries';

// El menu de la web tambien en las paginas legales (ADR-126, addenda del 18/12, decision «donde mas», A). Va en el layout
// porque tres de las cuatro son de cliente y la cabecera se monta en el servidor, sin mandar el diccionario al navegador.
export default async function LegalLayout({ children, params }: { children: ReactNode; params: Promise<{ lng: string }> }) {
  const { lng } = await params;
  const idioma: Locale = lng === 'ca' || lng === 'en' ? lng : 'es';
  return (
    <>
      <CabeceraPaginas idioma={idioma} idiomas={<IdiomasMismaRuta idioma={idioma} />} />
      {/* Las legales no tenian <main>; con la cabecera, Lighthouse lo pide (landmark-one-main) */}
      <main>{children}</main>
    </>
  );
}
