'use client';
// La barra fija de contacto del movil, comun a las paginas publicas (ADR-126, fase 1; antes vivia solo en la portada).
// Pasados 500 px, sale al subir un poco y se quita al bajar, para no tapar lo que se lee (Ruben, 25/12, tras el ensayo; ADR-131).
// Se esconde tambien mientras el cierre de la pagina (el bloque de cierre o el contacto de la portada) esta
// a la vista, para no ofrecer dos veces lo mismo. Antes, en la portada, el siguiente gesto de scroll la volvia a sacar
// encima del contacto: ahora cuentan todas las condiciones a la vez.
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
  const [subiendo, setSubiendo] = useState(false);
  const [cierreVisible, setCierreVisible] = useState(false);

  useEffect(() => {
    let ultimo = window.scrollY;
    let sube = false;
    const alMover = () => {
      // Recortado al alto de la pagina: el rebote de iOS al llegar abajo no cuenta como subir.
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      // 24 px para salir y 8 para quitarse: un temblor del dedo no la mueve.
      if (sube ? y > ultimo + 8 : y < ultimo - 24) {
        sube = !sube;
        ultimo = y;
      } else {
        ultimo = sube ? Math.min(ultimo, y) : Math.max(ultimo, y);
      }
      setSubiendo(sube && y > 500);
    };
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

  const visible = subiendo && !cierreVisible;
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
