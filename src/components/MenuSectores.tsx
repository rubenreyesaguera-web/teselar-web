'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

// La lista llega ya hecha ({ nombre, href }), para no meter en el navegador los textos enteros de cada sector.
export type Sector = { nombre: string; href: string };

// «Para tu sector ▾» del menu de arriba (ADR-126, addenda del 18/12: el menu es el recorrido de venta). Se abre al pasar el
// raton (solo con raton de verdad: en tactil el «hover» llega con el toque), al pulsar y con el teclado; se cierra con Esc,
// al salir y al pulsar fuera. Movimiento de Emil: 180 ms, ease-out fuerte, solo opacidad y transform, desde el boton.
export function MenuSectores({ sectores, rotulo }: { sectores: Sector[]; rotulo: string }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAbierto(false);
        caja.current?.querySelector('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('keydown', esc);
    };
  }, [abierto]);

  return (
    <div
      ref={caja}
      className="relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setAbierto(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setAbierto(false)}
      onBlur={(e) => {
        if (!caja.current?.contains(e.relatedTarget as Node)) setAbierto(false);
      }}
    >
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((a) => !a)}
        className="flex items-center gap-1 hover:text-innovacion transition-colors cursor-pointer"
      >
        {rotulo}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${abierto ? 'rotate-180' : ''}`}
        />
      </button>
      {/* El puente invisible (pt-3) deja pasar el raton del boton a la lista sin que se cierre */}
      <div
        id={id}
        className={`absolute left-0 top-full pt-3 origin-top-left transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
          abierto ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-1 scale-[0.97] pointer-events-none invisible'
        }`}
      >
        <ul className="min-w-56 rounded-2xl border border-claridad/10 bg-teselar-dark/95 backdrop-blur-md p-1.5 shadow-xl shadow-teselar-dark/40">
          {sectores.map((g) => (
            <li key={g.href}>
              <a
                href={g.href}
                className="block rounded-xl px-3.5 py-2.5 text-sm text-claridad/85 hover:bg-claridad/10 hover:text-innovacion focus-visible:bg-claridad/10 transition-colors"
              >
                {g.nombre}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// La misma lista en el menu del movil: se despliega en su sitio, sin otra pantalla.
export function SectoresMovil({ sectores, rotulo, alElegir }: { sectores: Sector[]; rotulo: string; alElegir: () => void }) {
  const [abierto, setAbierto] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((a) => !a)}
        className="flex w-full items-center justify-between hover:text-innovacion transition-colors cursor-pointer"
      >
        {rotulo}
        <ChevronDown size={22} aria-hidden="true" className={`transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`} />
      </button>
      <ul id={id} hidden={!abierto} className="mt-3 flex flex-col gap-3 border-l border-innovacion/40 pl-4 text-base font-semibold text-claridad/80">
        {sectores.map((g) => (
          <li key={g.href}>
            <a href={g.href} onClick={alElegir} className="hover:text-innovacion transition-colors">
              {g.nombre}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
