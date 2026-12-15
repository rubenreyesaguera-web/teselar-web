// El bloque de cierre de las paginas publicas (ADR-126, W8 y su addenda del 15/12): la pregunta propia de la pagina, el
// boton de la charla (con quien esta detras justo encima: ensayo de la fase 2, 15/12) y, debajo y pequeno, la salida por WhatsApp y la nota de siempre. Sin estado ni JavaScript: se pinta
// en el servidor. En la portada no se usa: alli el cierre es el apartado de contacto, con su pregunta. En la demo
// tampoco: ya cierra con su boton, que lleva a la reserva lo que conto el visitante (decidido por Ruben el 15/12).
import { dictionaries, type Locale } from '../i18n/dictionaries';
import { RESERVA_DIAGNOSTICO } from '../lib/reserva';
import { WHATSAPP_RUBEN } from '../lib/demo/enlace';

export const ID_BLOQUE_CIERRE = 'cierre';

export function BloqueCierre({ idioma, pregunta, subtitulo }: { idioma: Locale; pregunta: string; subtitulo?: string }) {
  const t = dictionaries[idioma];
  const whatsapp = `https://wa.me/${WHATSAPP_RUBEN}?text=${encodeURIComponent(t.leads.wa_generico)}`;
  return (
    <section id={ID_BLOQUE_CIERRE} aria-labelledby="cierre-pregunta" className="py-20 md:py-28 border-t border-claridad/10">
      <div className="max-w-3xl">
        <h2 id="cierre-pregunta" className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.05] text-claridad text-balance">
          {pregunta}
        </h2>
        {subtitulo && <p className="mt-5 text-lg md:text-xl leading-relaxed text-claridad/85 max-w-[60ch] text-pretty">{subtitulo}</p>}
        <p className="mt-5 text-base md:text-lg leading-relaxed text-claridad/85 max-w-[60ch] text-pretty">{t.cierre.quien}</p>
        <a
          href={RESERVA_DIAGNOSTICO}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-9 inline-flex items-center bg-innovacion text-teselar-dark font-bold text-base px-6 py-3.5 rounded-md hover:bg-[#2fd4bc] active:scale-[0.97] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-innovacion"
        >
          {t.hero.cta_alt}
        </a>
        <p className="mt-5 text-sm text-claridad/75">
          {t.cierre.escribir}{' '}
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-claridad underline underline-offset-4 decoration-claridad/50 hover:decoration-claridad"
          >
            WhatsApp
          </a>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-claridad/70 max-w-[60ch] text-pretty">{t.hero.cta_note}</p>
      </div>
    </section>
  );
}
