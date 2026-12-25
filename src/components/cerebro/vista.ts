// Los trozos de HTML que pinta el servidor y que el motor vuelve a pintar al cambiar de negocio. Salen de un solo sitio
// para que al llegar el motor no salte nada. Todo el texto es nuestro (es.ts, ca.ts, en.ts): no entra nada de fuera.
import type { Textos, TextosNegocio } from './tipos';

const ONDAS = Array.from(
  { length: 34 },
  (_, k) => `<i style="height:${18 + Math.round(Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.55)) * 78)}%;animation-delay:${k * 45}ms"></i>`,
).join('');

export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const htmlVoz = (n: TextosNegocio) => `<div class="onda" aria-hidden="true">${ONDAS}</div><p>${n.voz}</p>`;
export const htmlPersona = (n: TextosNegocio) => `${mayuscula(n.experto)}, ${n.en}`;

export const htmlLista = (t: Textos, n: TextosNegocio, sinContestar: number) =>
  t
    .preguntas(n, sinContestar)
    .map((p, i) => {
      const hoja = i === 0 ? `<div class="hoja5 alta"><div class="paso">${t.paso.escucha}</div><div class="voz5">${htmlVoz(n)}</div></div>` : '';
      const notas = p.notas.map((x, k) => `<p class="nota${k ? ' fuerte' : ''}">${x}</p>`).join('');
      return `<li><button type="button" aria-expanded="${i === 0}">${p.q}</button><div class="r"${i ? ' hidden' : ''}>${hoja}<p>${p.a}</p>${notas}</div></li>`;
    })
    .join('');

export const htmlDudas = (n: TextosNegocio) =>
  n.dudas
    .map(([q, a], i) => `<div class="duda"><button type="button" aria-expanded="${i === 0}">${q}</button><div${i ? ' hidden' : ''}>${a}</div></div>`)
    .join('');

export const htmlNotas = (n: TextosNegocio) => `<div class="nota6">${n.notas}</div>`;

export const htmlPermisos = (t: Textos) =>
  t.tuya.permisos.lista
    .map(([nombre, , si]) => `<button type="button" class="per" role="switch" aria-checked="${si}">${nombre}<span class="sw"></span></button>`)
    .join('');
