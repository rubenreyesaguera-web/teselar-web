// Las condiciones particulares de lo que contrata, para leerlas o imprimirlas. Se abre en otra pestaña desde la propuesta, asi
// que aqui si puede haber enlaces a anclas: en esta direccion no viaja la capacidad para aceptar.
import React from 'react';
import { rutaCondiciones, type Lengua } from '@/lib/propuestas/condiciones';
import { contratoDe } from '@/lib/propuestas/contrato';
import { fechaLarga } from '@/lib/propuestas/formato';
import type { InstantaneaV1 } from '@/lib/propuestas/instantanea';
import { apartadosDe, particularesVersion } from '@/lib/propuestas/particulares';
import { TEXTOS } from '@/lib/propuestas/textos';

export default function Particulares({ instantanea: p, lengua: l }: { instantanea: InstantaneaV1; lengua: Lengua }) {
  const contrato = contratoDe(p);
  if (!contrato) return null;
  const { version, productos } = contrato.particulares;
  const texto = particularesVersion(version)!;
  const apartados = apartadosDe(productos, l, texto);
  const T = TEXTOS[l].particulares;
  const otra: Lengua = l === 'es' ? 'ca' : 'es';

  return (
    <main className="particulares" lang={l}>
      <header>
        <h1>{texto.texto[l].titulo}</h1>
        <p>{T.deLaPropuesta(p.referencia)}</p>
        <p className="nota">{T.version(version, fechaLarga(texto.enVigor, l))}</p>
        <p className="particulares-enlaces">
          <a href={rutaCondiciones(l, contrato.generales.version)}>{T.generales(contrato.generales.version)}</a>
          <a href={`/p/${p.referencia}/condiciones/${otra}`} hrefLang={otra} lang={otra}>
            {T.otra}
          </a>
        </p>
        <nav aria-label={T.indice}>
          <ul>
            {apartados.map((a) => (
              <li key={a.id}>
                <a href={`#ap-${a.id}`}>{a.titulo}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      {apartados.map((a) => (
        <section key={a.id} id={`ap-${a.id}`} aria-labelledby={`ap-${a.id}-t`}>
          <h2 id={`ap-${a.id}-t`}>{a.titulo}</h2>
          <p className="nota">{a.nota}</p>
          <dl>
            {a.clausulas.map((c) => (
              <div key={c.id}>
                <dt>{c.id}</dt>
                <dd>
                  {c.parrafos.map((t, i) => (
                    <p key={i}>{t}</p>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <footer>
        <p>{T.cerrar}</p>
      </footer>
    </main>
  );
}
