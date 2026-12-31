import { dictionaries, type Locale } from '../i18n/dictionaries';
import { PRECIO_PROCESOS, PROCESOS, euros } from '../data/procesos';
import { SERVICIOS, rutaServicio } from '../data/servicios';

// Los nueve procesos del 08 en tres grupos, con su precio y hasta donde llega cada uno (ADR-134, addenda del 31/12).
// Todo HTML: el desplegable es un <details>, sin JavaScript.
export function SeccionProcesos({ idioma }: { idioma: Locale }) {
  const p = PROCESOS[idioma];
  const automatizaciones = SERVICIOS.find((s) => s.id === 'automatizaciones')!;
  return (
    <section id="s-procesos" aria-labelledby="procesos">
      <h2 id="procesos" className="titulo">{p.titulo}</h2>
      <p className="entradilla">{p.intro}</p>
      <div className="hoja hoja-procesos">
        <div className="grupos">
          {p.grupos.map((g) => (
            <div key={g.nombre}>
              <h3>{g.nombre}</h3>
              <dl>
                {g.procesos.map((x) => (
                  <div key={x.nombre}>
                    <dt>{x.nombre}</dt>
                    <dd>{x.hace}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="siempre">{p.siempre}</p>
        <details>
          <summary><span aria-hidden="true">+</span>{p.dondeAcaba}</summary>
          <dl>
            {p.grupos.flatMap((g) => g.procesos).map((x) => (
              <div key={x.nombre}>
                <dt>{x.nombre}</dt>
                <dd>{x.acaba}</dd>
              </div>
            ))}
          </dl>
        </details>
        <h3 id="tabla-precios" className="cuanto">{p.cuanto}</h3>
        <dl className="precios">
          {Object.entries(PRECIO_PROCESOS).map(([n, precio]) => (
            <div key={n}>
              <dt>{n} {p.unidad}</dt>
              <dd>{euros(precio, idioma)}</dd>
            </div>
          ))}
        </dl>
        <p className="iva">{p.iva}</p>
      </div>
      <div className="tras-procesos">
        <p><strong>{p.decidir}</strong> {dictionaries[idioma].services.s8.paso}</p>
        <p><strong>{p.una}</strong> {p.unaTexto} <a href={rutaServicio(automatizaciones, idioma)}>{p.unaEnlace}</a></p>
      </div>
    </section>
  );
}
