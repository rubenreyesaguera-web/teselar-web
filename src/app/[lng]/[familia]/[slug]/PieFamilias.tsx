import type { Locale } from '../../../../i18n/dictionaries';
import { ETIQUETAS_GREMIO, GREMIOS, rutaGremio } from '../../../../data/gremios';
import { ETIQUETAS_PUEBLO, PUEBLOS, rutaPueblo } from '../../../../data/pueblos';
import { ETIQUETAS_GLOSARIO, esIdiomaGlosario, rutaIndiceGlosario } from '../../../../data/glosario';
import { ETIQUETAS_SERVICIO, SERVICIOS, contenidoServicio, rutaServicio } from '../../../../data/servicios';

// El pie de las paginas de servicio y de gremio (UX/UI, «Navegacion»: «Servicios» y «Para tu sector»; y «Zona», desde la F4).
// Es donde los buscadores ven la estructura sin cargar el menu. Solo enlaza a lo que existe en este idioma.
export function PieFamilias({ idioma, derechos }: { idioma: Locale; derechos: string }) {
  const gremios = GREMIOS.filter((g) => rutaGremio(g, idioma));
  return (
    <footer className="border-t border-claridad/10">
      <div className="mx-auto max-w-5xl px-5 md:px-8 pt-10 grid gap-8 sm:grid-cols-[2fr_1fr_1fr] text-sm">
        <nav aria-labelledby="pie-servicios">
          <h2 id="pie-servicios" className="font-bold text-innovacion mb-3">{ETIQUETAS_SERVICIO[idioma].servicios}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {SERVICIOS.map((s) => (
              <li key={s.id}>
                <a href={rutaServicio(s, idioma)} className="text-claridad/75 hover:text-innovacion transition-colors">
                  {contenidoServicio(s, idioma).titulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {gremios.length > 0 && (
          <nav aria-labelledby="pie-sectores">
            <h2 id="pie-sectores" className="font-bold text-innovacion mb-3">{ETIQUETAS_GREMIO[idioma].sectores}</h2>
            <ul className="grid gap-2">
              {gremios.map((g) => (
                <li key={g.id}>
                  <a href={rutaGremio(g, idioma)} className="text-claridad/75 hover:text-innovacion transition-colors">
                    {g.textos[idioma]!.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-labelledby="pie-zona">
          <h2 id="pie-zona" className="font-bold text-innovacion mb-3">{ETIQUETAS_PUEBLO[idioma].zona}</h2>
          <ul className="grid gap-2">
            {PUEBLOS.map((p) => (
              <li key={p.id}>
                <a href={rutaPueblo(p, idioma)} className="text-claridad/75 hover:text-innovacion transition-colors">
                  {p.textos[idioma].nombre}
                </a>
              </li>
            ))}
            {/* El glosario, solo en es y ca (W4) */}
            {esIdiomaGlosario(idioma) && (
              <li className="pt-2">
                <a href={rutaIndiceGlosario(idioma)} className="text-claridad/75 hover:text-innovacion transition-colors">
                  {ETIQUETAS_GLOSARIO[idioma].glosario}
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="mx-auto max-w-5xl px-5 md:px-8 py-8 flex flex-col md:flex-row gap-3 justify-between text-sm text-claridad/70">
        <span suppressHydrationWarning>&copy; {new Date().getFullYear()} Teselar Software. {derechos}</span>
        <a href={`/${idioma}/legal/privacidad`} className="hover:text-innovacion transition-colors">
          {idioma === 'es' ? 'Política de privacidad' : idioma === 'ca' ? 'Política de privacitat' : 'Privacy policy'}
        </a>
      </div>
    </footer>
  );
}
