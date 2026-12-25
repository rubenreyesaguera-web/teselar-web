'use client';
// Descarga y enciende el motor del cerebro solo cuando la seccion esta cerca: quien no baja, no lo paga.
import { useEffect, useRef, type ReactNode } from 'react';
import type { Locale } from '../../i18n/dictionaries';

const TEXTOS = {
  es: () => import('./es').then((m) => m.es),
  ca: () => import('./ca').then((m) => m.ca),
  en: () => import('./en').then((m) => m.en),
};

export function MontaCerebro({ idioma, children }: { idioma: Locale; children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    let para: (() => void) | undefined;
    let fuera = false;
    const vigia = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        vigia.disconnect();
        Promise.all([import('./motor'), TEXTOS[idioma]()]).then(([m, t]) => {
          if (!fuera) para = m.monta(el, t);
        });
      },
      { rootMargin: '500px 0px' },
    );
    vigia.observe(el);
    return () => {
      fuera = true;
      vigia.disconnect();
      para?.();
    };
  }, [idioma]);
  return (
    <div ref={raiz} className="cerebro-ia">
      {children}
    </div>
  );
}
