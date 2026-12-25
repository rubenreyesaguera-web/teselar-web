// «Como trabaja la IA en tu empresa», en la pagina de IA (ADR-126, addenda del 25/12; diseño y textos decididos con Ruben, uno a
// uno). El texto sale del servidor; el cerebro y los trabajos los enciende el motor en el navegador.
import type { Locale } from '../../i18n/dictionaries';
import { MontaCerebro } from './MontaCerebro';
import { NEGOCIOS, type Textos } from './tipos';
import { htmlDudas, htmlLista, htmlNotas, htmlPermisos, htmlPersona } from './vista';
import { es } from './es';
import { ca } from './ca';
import { en } from './en';
import './cerebro.css';

const TEXTOS: Record<Locale, Textos> = { es, ca, en };

export const tituloCerebro = (idioma: Locale) => TEXTOS[idioma].titulo;

export function SeccionCerebro({ idioma }: { idioma: Locale }) {
  const t = TEXTOS[idioma];
  const n = t.negocios[NEGOCIOS[0].id];
  const { ikea, tuya } = t;
  const html = (h: string) => ({ __html: h });
  return (
    <MontaCerebro idioma={idioma}>
      <section className="escena" data-c="escena" aria-labelledby="cerebro">
        <div className="dentro">
          <h2 id="cerebro">{t.titulo}</h2>
          <p className="entrada">{t.entrada}</p>
          <div className="zona">
            <div className="fija" data-c="fija">
              <canvas data-c="red" role="img" aria-label={t.ariaCerebro} />
              <canvas data-c="cables" aria-hidden="true" />
              <div className="cosas" data-c="cosas" />
            </div>
          </div>
          <p className="quien5" id="cerebro-elige">{t.elige}</p>
          <div className="sectores" data-c="sectores" role="group" aria-labelledby="cerebro-elige">
            {NEGOCIOS.map(({ id }, i) => (
              <button key={id} type="button" aria-pressed={i === 0}>{t.negocios[id].nombre}</button>
            ))}
          </div>
          <ul className="lista" data-c="lista" dangerouslySetInnerHTML={html(htmlLista(t, n, NEGOCIOS[0].mes[2]))} />
          <p className="pie">{t.pie}</p>
        </div>
      </section>

      <section className="grande" data-c="grande" aria-labelledby="cerebro-ikea">
        <div>
          <div>
            <h3 id="cerebro-ikea">{ikea.titulo}</h3>
            <p>{ikea.texto}</p>
            <p><a href="#q21">{ikea.enlace}</a></p>
          </div>
          <div>
            <p className="uno"><i /><span data-c="persona">{htmlPersona(n)}</span></p>
            <canvas data-c="puntos" role="img" aria-label={ikea.aria} />
            <p className="miles">{ikea.pie}</p>
          </div>
        </div>
      </section>

      <section className="tuya" data-c="tuya" aria-labelledby="cerebro-tuya">
        <svg data-c="fibras" aria-hidden="true" />
        <div>
          <h3 id="cerebro-tuya">{tuya.titulo}</h3>
          <p className="quien5" data-c="donde">{tuya.ejemplo(n.en)}</p>
          <div className="tres">
            <div>
              <div className="h6">
                <div className="paso">{tuya.equipo.rotulo}</div>
                <div data-c="dudas" dangerouslySetInnerHTML={html(htmlDudas(n))} />
              </div>
              <p>{tuya.equipo.texto}</p>
            </div>
            <div>
              <div className="h6">
                <div className="paso" data-c="paso6" role="status">{tuya.ayudas.rotulo}</div>
                <div className="toca" data-c="ayudas">
                  {tuya.ayudas.botones.map((b) => <button key={b} type="button" aria-pressed={false}>{b}</button>)}
                </div>
                <div data-c="ayuda" dangerouslySetInnerHTML={html(htmlNotas(n))} />
              </div>
              <p>{tuya.ayudas.texto}</p>
            </div>
            <div>
              <div className="h6">
                <div className="paso">{tuya.permisos.rotulo}</div>
                <div data-c="permisos" dangerouslySetInnerHTML={html(htmlPermisos(t))} />
                <div className="toca" data-c="quien" role="group" aria-label={tuya.permisos.grupo}>
                  {tuya.permisos.quien.map((b, i) => <button key={b} type="button" aria-pressed={i === 0}>{b}</button>)}
                </div>
                <div className="ve" data-c="ve" role="status">{tuya.permisos.inicio}</div>
              </div>
              <p>{tuya.permisos.texto}</p>
            </div>
          </div>
          <p className="tess5">{tuya.tess.antes} <button type="button" data-c="abreTess">{tuya.tess.enlace}</button></p>
        </div>
      </section>
    </MontaCerebro>
  );
}
