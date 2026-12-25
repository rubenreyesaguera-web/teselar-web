import type { ReactNode } from 'react';
import type { Locale } from '../i18n/dictionaries';
import { dictionaries } from '../i18n/dictionaries';
import { GREMIOS, rutaGremio } from '../data/gremios';
import { CabeceraPaginasCliente } from './CabeceraPaginasCliente';
import type { Seccion } from './portada/SeccionActual';

// `fija`: la cabecera de la portada, de lado a lado y opaca (ADR-131); pide un padre con la clase `portada`. Las legales siguen con la
// de siempre. `secciones` (servicios y sectores): la linea que avanza y, en el movil, el desplegable para saltar a otra.
// Se monta en el servidor: del diccionario solo pasan al navegador los rotulos del menu.
export function CabeceraPaginas({ idioma, idiomas, fija, secciones, enServicios }: {
  idioma: Locale; idiomas: ReactNode; fija?: boolean; secciones?: Seccion[]; enServicios?: boolean;
}) {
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
  return <CabeceraPaginasCliente idioma={idioma} idiomas={idiomas} t={t} sectores={sectores} fija={fija} secciones={secciones} enServicios={enServicios} />;
}
