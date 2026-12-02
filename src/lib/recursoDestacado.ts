// El recurso que ofrecen el aviso de salida y el pie de la portada (doc 06, decidido por Rubén el 2/12/2026, opción C).
// Se cambia aquí y solo aquí. Cuando haya dos o más, cuál va se decide con Rubén (preguntarlo con un toque o alternarlos
// midiendo cuál deja más correos): pendiente en 07_Pendientes, ligado al recurso de cobros.
import { SLUG, TEXTOS, idiomaValido } from '../data/cuandoAlgoFalla';

export function recursoDestacado(lng: string) {
  const idioma = idiomaValido(lng);
  const t = TEXTOS[idioma];
  return {
    href: `/${idioma}/recursos/${SLUG}`,
    tituloCorto: t.tituloCorto,
    salida: t.salida,
  };
}
