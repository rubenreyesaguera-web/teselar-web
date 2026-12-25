'use client';
// La barra fija de contacto del movil, comun a las paginas publicas (ADR-126, fase 1; antes vivia solo en la portada).
// Sale pasados 500 px y se esconde mientras el cierre de la pagina (el bloque de cierre o el contacto de la portada) esta
// a la vista, para no ofrecer dos veces lo mismo. Antes, en la portada, el siguiente gesto de scroll la volvia a sacar
// encima del contacto: ahora cuentan las dos condiciones a la vez.
// Movimiento (Emil, ADR-111): solo transform y opacidad, 200 ms con ease-out, y nada si se pide reducir movimiento.
import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';

export function BarraContactoMovil({
  href,
  texto,
  idCierre,
  huecoChat = false,
}: {
  href: string;
  texto: string;
  /** El `id` del elemento con el que la barra se esconde. */
  idCierre: string;
  /** La portada lleva el boton de TesS abajo a la derecha: la barra le deja sitio. */
  huecoChat?: boolean;
}) {
  const [pasado, setPasado] = useState(false);
  const [cierreVisible, setCierreVisible] = useState(false);

  useEffect(() => {
    const alMover = () => setPasado(window.scrollY > 500);
    alMover();
    window.addEventListener('scroll', alMover, { passive: true });
    return () => window.removeEventListener('scroll', alMover);
  }, []);

  useEffect(() => {
    const el = document.getElementById(idCierre);
    if (!el) return;
    const observador = new IntersectionObserver(([e]) => setCierreVisible(e.isIntersecting), { threshold: 0.1 });
    observador.observe(el);
    return () => observador.disconnect();
  }, [idCierre]);

  const visible = pasado && !cierreVisible;
  return (
    <div
      data-flota="abajo"
      aria-hidden={!visible}
      className={`md:hidden fixed bottom-6 left-0 right-0 z-50 pl-4 ${huecoChat ? 'pr-24' : 'pr-4'} pointer-events-none transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-[calc(100%+1.5rem)] opacity-0'
      }`}
    >
      <div className={`max-w-sm mx-auto ${visible ? 'pointer-events-auto' : ''}`}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={visible ? undefined : -1}
          className="w-full bg-innovacion text-teselar-dark font-bold text-base py-4 rounded-xl sticky-cta-bar flex items-center justify-center gap-2 active:scale-[0.97] transition-transform duration-150"
        >
          <Calendar size={18} aria-hidden="true" />
          <span>{texto}</span>
        </a>
      </div>
    </div>
  );
}
