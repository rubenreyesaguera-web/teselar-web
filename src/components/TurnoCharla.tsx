'use client';
// En la cabecera del movil no caben los idiomas y la charla: se turnan (Ruben, 25/12, ADR-131). Al llegar, los idiomas; cuando el
// boton grande de la charla ya ha quedado atras, «Charla gratis» ocupa su sitio; y con el cierre a la vista, otra vez los idiomas,
// para no ofrecer dos veces lo mismo. Sustituye a la barra fija de abajo, que tapaba texto. Desde sm caben los dos y no hace nada.
import { useEffect, useState, type ReactNode } from 'react';

/** Lo que hay que bajar en las paginas sin boton en la entrada (sectores, pueblos y glosario). */
const SIN_BOTON = 300;

export function TurnoCharla({ href, texto, idCierre, children }: { href: string; texto: string; idCierre: string; children: ReactNode }) {
  const [charla, setCharla] = useState(false);

  useEffect(() => {
    let pedido = 0;
    const lee = () => {
      pedido = 0;
      const boton = document.querySelector('[data-primera-charla]');
      const cierre = document.getElementById(idCierre)?.getBoundingClientRect();
      const atras = boton ? boton.getBoundingClientRect().bottom < 64 : window.scrollY > SIN_BOTON;
      const enCierre = !!cierre && cierre.top < window.innerHeight * 0.6 && cierre.bottom > 64;
      setCharla(atras && !enCierre);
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
  }, [idCierre]);

  return (
    <>
      <div className={charla ? 'max-sm:hidden' : undefined}>{children}</div>
      {charla && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="charla-cabecera">
          {texto}
        </a>
      )}
    </>
  );
}
