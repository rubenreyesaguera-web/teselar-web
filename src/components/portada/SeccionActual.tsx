'use client';
// Saber donde estas (ADR-131, 25/12). Vive dentro de la cabecera fija: una linea al pie que avanza al bajar y llega al final en el
// contacto y, en el movil, el nombre de la seccion, que se despliega para saltar a otra. En el ordenador ilumina la entrada del menu.
// La linea es la unica excepcion a no atar nada al scroll (ADR-110): no oculta texto y es una sola raya (transform, fuera de React).
import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export type Seccion = { id: string; nombre: string };

export function SeccionActual({ secciones, alAbrir }: { secciones: Seccion[]; alAbrir: () => void }) {
  const [actual, setActual] = useState(0);
  const [abierto, setAbierto] = useState(false);
  const raya = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const ids = secciones.map((s) => s.id).join(' ');

  useEffect(() => {
    const cabecera = raya.current?.closest('header');
    const els = ids.split(' ').map((id) => document.getElementById(id));
    if (!cabecera || els.some((e) => !e)) return;
    let pedido = 0;
    let antes = -1;
    const lee = () => {
      pedido = 0;
      const arriba = els.map((e) => e!.getBoundingClientRect().top);
      const total = arriba[arriba.length - 1] + window.scrollY - cabecera.offsetHeight;
      const k = arriba.reduce((a, y, i) => (i && y < window.innerHeight * 0.35 ? i : a), 0);
      if (raya.current) raya.current.style.transform = `scaleX(${Math.max(0, Math.min(1, window.scrollY / total)).toFixed(4)})`;
      if (k === antes) return;
      antes = k;
      setActual(k);
      cabecera.querySelectorAll('.menu-secciones a[href^="#"]').forEach((a) => {
        if (k && a.getAttribute('href') === `#${els[k]!.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    const pide = () => {
      pedido ||= requestAnimationFrame(lee);
    };
    pide();
    window.addEventListener('scroll', pide, { passive: true });
    window.addEventListener('resize', pide);
    return () => {
      cancelAnimationFrame(pedido);
      window.removeEventListener('scroll', pide);
      window.removeEventListener('resize', pide);
    };
  }, [ids]);

  useEffect(() => {
    if (!abierto) return;
    const dentro = (n: EventTarget | null) => boton.current?.contains(n as Node) || lista.current?.contains(n as Node);
    const fuera = (e: Event) => {
      if (!dentro(e.target)) setAbierto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('focusin', fuera);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('focusin', fuera);
      document.removeEventListener('keydown', esc);
    };
  }, [abierto]);

  return (
    <>
      <button
        ref={boton}
        type="button"
        className="aqui lg:hidden"
        aria-expanded={abierto}
        aria-controls="secciones"
        onClick={() => {
          if (!abierto) alAbrir();
          setAbierto(!abierto);
        }}
      >
        <span key={actual} className="aqui-nombre">{secciones[actual].nombre}</span>
        <ChevronDown size={16} strokeWidth={2.5} aria-hidden="true" />
      </button>
      <div ref={lista} id="secciones" className="salto lg:hidden" data-abierto={abierto || undefined}>
        {secciones.map((s, i) => (
          <a key={s.id} href={i ? `#${s.id}` : '#'} aria-current={i === actual ? 'true' : undefined} onClick={() => setAbierto(false)}>
            {s.nombre}
          </a>
        ))}
      </div>
      <div className="velo lg:hidden" data-abierto={abierto || undefined} aria-hidden="true" />
      <div ref={raya} className="raya" aria-hidden="true" />
    </>
  );
}
