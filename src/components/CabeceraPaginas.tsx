import type { ReactNode } from 'react';
import type { Locale } from '../i18n/dictionaries';
import { dictionaries } from '../i18n/dictionaries';
import { GREMIOS, rutaGremio } from '../data/gremios';
import { CabeceraPaginasCliente } from './CabeceraPaginasCliente';

// Se monta en el servidor: del diccionario solo pasan al navegador los rotulos del menu.
export function CabeceraPaginas({ idioma, idiomas }: { idioma: Locale; idiomas: ReactNode }) {
  const d = dictionaries[idioma];
  const t = {
    nav: { sectors: d.nav.sectors, services: d.nav.services, work: d.nav.work, demo: d.nav.demo, contact: d.nav.contact },
    a11y: { abrir_menu: d.a11y.abrir_menu, cerrar_menu: d.a11y.cerrar_menu },
    hero: { cta_alt: d.hero.cta_alt },
  };
  const sectores = GREMIOS.flatMap((g) => {
    const href = rutaGremio(g, idioma);
    return href ? [{ nombre: g.textos[idioma]!.nombre, href }] : [];
  });
  return <CabeceraPaginasCliente idioma={idioma} idiomas={idiomas} t={t} sectores={sectores} />;
}
