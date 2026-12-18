// `llms.txt` generado (plan de paginas, fase 1, tramo 6; PRD 8 y SAD): la cabecera y el cuerpo escritos a mano de siempre
// (`llmsTexto.ts`) y, entre los dos, una seccion por familia con una linea por pagina, como el de bigseo. Sale de la misma
// lista que el sitemap (`paginas.ts`), asi que no se queda atras cuando se anade una pagina.
import { CABECERA_LLMS, CUERPO_LLMS } from './llmsTexto';
import { PAGINAS, type Seccion, urlAbsoluta } from './paginas';

const TITULOS: Record<Seccion, string> = {
  inicio: 'Páginas',
  servicios: 'Servicios (una página por servicio, con su precio, qué incluye y sus preguntas)',
  sectores: 'Para tu sector (un día del gremio sin y con la pieza, y lo que le sirve)',
  zona: 'Zona (un pueblo por página, con cifras de sus negocios y su fuente)',
  glosario: 'Glosario (qué es cada palabra y para qué sirve en un negocio, con un ejemplo)',
  recursos: 'Recursos',
};

// Las que no van al sitemap pero sirven a quien lee esto: la reserva (otro dominio) y los textos legales.
const EXTRA_INICIO = [
  '- [Reservar la charla gratuita](https://reservas.teselarsoftware.com/teselarsoftware): 30 minutos, sin coste ni compromiso.',
  `- [Aviso legal](${urlAbsoluta('/es/legal/aviso-legal')}), [privacidad](${urlAbsoluta('/es/legal/privacidad')}), [cookies](${urlAbsoluta('/es/legal/cookies')}) y [condiciones](${urlAbsoluta('/es/legal/condiciones')}).`,
];

function linea(p: (typeof PAGINAS)[number]): string {
  const principal = p.rutas.es ?? p.rutas.ca ?? p.rutas.en!;
  const otros = [
    p.rutas.ca && p.rutas.ca !== principal ? `[català](${urlAbsoluta(p.rutas.ca)})` : null,
    p.rutas.en && p.rutas.en !== principal ? `[English](${urlAbsoluta(p.rutas.en)})` : null,
  ].filter(Boolean);
  const tambien = otros.length ? ` También en ${otros.join(' y en ')}.` : '';
  return `- [${p.nombre}](${urlAbsoluta(principal)}): ${p.resumen}${tambien}`;
}

export function textoLlms(): string {
  const secciones = (Object.keys(TITULOS) as Seccion[]).map((s) => {
    const lineas = PAGINAS.filter((p) => p.seccion === s).map(linea);
    if (s === 'inicio') lineas.push(...EXTRA_INICIO);
    return `## ${TITULOS[s]}\n\n${lineas.join('\n')}`;
  });
  return `${CABECERA_LLMS}\n\n${secciones.join('\n\n')}\n\n${CUERPO_LLMS}\n`;
}
