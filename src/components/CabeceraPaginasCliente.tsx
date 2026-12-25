'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import type { Locale } from '../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../lib/reserva';
import { MenuSectores, SectoresMovil, type Sector } from './MenuSectores';
import { TurnoCharla } from './TurnoCharla';
import { ID_BLOQUE_CIERRE } from './idCierre';
import { SeccionActual, type Seccion } from './portada/SeccionActual';

// La cabecera de las paginas interiores (servicio, sector, pueblo y glosario): el mismo menu que la portada, el recorrido de
// venta (ADR-126, addenda del 18/12, A). Los idiomas llegan ya montados desde cada pagina, porque cada una sabe a donde lleva
// su version en otro idioma. La charla, como el bloque de cierre de estas paginas: directa a la reserva. Los textos llegan
// sueltos (CabeceraPaginas.tsx) para no mandar el diccionario entero al navegador.
export type TextosCabecera = {
  nav: { sectors: string; services: string; work: string; demo: string; contact: string };
  a11y: { abrir_menu: string; cerrar_menu: string };
  hero: { cta_alt: string };
};

export function CabeceraPaginasCliente({ idioma, idiomas, t, sectores, fija = false, secciones, enServicios = false }: {
  idioma: Locale; idiomas: ReactNode; t: TextosCabecera; sectores: Sector[]; fija?: boolean; secciones?: Seccion[]; enServicios?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = '';
    };
  }, [abierto]);

  const enlaces = [
    { href: `/${idioma}#services`, texto: t.nav.services, aqui: enServicios },
    { href: `/${idioma}#trabajos`, texto: t.nav.work },
    { href: `/${idioma}/demo`, texto: t.nav.demo },
  ];

  return (
    <header data-flota="arriba" className={fija ? 'cabecera-paginas sticky top-0 z-[60] px-4 md:px-8' : 'sticky top-0 z-50 px-4 pt-4 md:px-8'}>
      <nav className={`max-w-7xl mx-auto flex justify-between items-center ${fija ? 'gap-2 lg:gap-4' : 'gap-4 glass-panel px-5 md:px-6 py-3 rounded-full shadow-lg shadow-teselar-dark/20'}`}>
        {/* Nombre accesible igual al texto que se ve: en movil el texto se oculta y queda solo el logo (Lighthouse, link-name) */}
        <a href={`/${idioma}`} aria-label="TESELAR Software" className="flex items-center gap-3 hover:opacity-85 transition-opacity">
          <img src="/isotipo.svg" alt="" width={36} height={36} className="w-9 h-9" />
          <span className="font-extrabold text-lg md:text-xl tracking-tight whitespace-nowrap hidden sm:inline-block lg:hidden xl:inline-block">
            TESELAR <span className="text-innovacion font-black">Software</span>
          </span>
        </a>

        {secciones && <SeccionActual secciones={secciones} alAbrir={() => setAbierto(false)} />}

        <div className="menu-secciones hidden lg:flex items-center gap-6 xl:gap-8 whitespace-nowrap font-medium text-sm text-claridad/80">
          <MenuSectores sectores={sectores} rotulo={t.nav.sectors} />
          {enlaces.map((e) => (
            <a key={e.href} href={e.href} aria-current={e.aqui ? 'true' : undefined} className="hover:text-innovacion transition-colors">
              {e.texto}
            </a>
          ))}
        </div>

        <div className={`flex items-center ${fija ? 'gap-2.5 sm:gap-4' : 'gap-4'}`}>
          {fija ? <TurnoCharla href={RESERVA_DIAGNOSTICO} texto={t.nav.contact} idCierre={ID_BLOQUE_CIERRE}>{idiomas}</TurnoCharla> : idiomas}
          <a
            href={RESERVA_DIAGNOSTICO}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-innovacion text-teselar-dark font-extrabold text-xs tracking-wider uppercase px-5 py-2.5 rounded-full hover:bg-claridad active:scale-[0.97] transition-all duration-300 whitespace-nowrap hidden sm:inline-block"
          >
            {t.nav.contact}
          </a>
          <button
            type="button"
            onClick={() => setAbierto((a) => !a)}
            aria-label={abierto ? t.a11y.cerrar_menu : t.a11y.abrir_menu}
            aria-expanded={abierto}
            aria-controls="menu-paginas"
            className="lg:hidden p-1 text-claridad hover:text-innovacion transition-colors cursor-pointer"
          >
            {abierto ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <div
        id="menu-paginas"
        hidden={!abierto}
        className={`fixed inset-x-0 bottom-0 ${fija ? 'top-[var(--cabecera)]' : 'top-[5.5rem]'} z-40 overflow-y-auto bg-[#031622]/97 backdrop-blur-xl px-8 pt-6 pb-10 lg:hidden`}
      >
        <div className="flex flex-col gap-5 text-xl font-bold text-claridad/90 border-b border-claridad/10 pb-8">
          <SectoresMovil sectores={sectores} rotulo={t.nav.sectors} alElegir={() => setAbierto(false)} />
          {enlaces.map((e) => (
            <a key={e.href} href={e.href} onClick={() => setAbierto(false)} className="hover:text-innovacion transition-colors">
              {e.texto}
            </a>
          ))}
        </div>
        <a
          href={RESERVA_DIAGNOSTICO}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setAbierto(false)}
          className="mt-8 block w-full bg-innovacion text-teselar-dark text-center font-extrabold py-3.5 rounded-full hover:bg-claridad"
        >
          {t.hero.cta_alt}
        </a>
        {/* Tambien aqui: al bajar, en la cabecera los idiomas dejan su sitio a la charla */}
        {fija && <div className="idiomas-menu">{idiomas}</div>}
      </div>
    </header>
  );
}
