// Los enlaces que TesS escribe en el chat, para que se puedan pulsar (Rubén, 23/12). Solo los de Teselar: el texto lo escribe
// un modelo, y un enlace inventado o colado en la conversación no debe quedar a un toque.
export type Trozo = { texto: string; url?: string };

const ENLACE = /https:\/\/[^\s<>«»"]+/g;
const NUESTRO = /^(?:[a-z0-9-]+\.)?teselarsoftware\.com$/;

/** Parte un mensaje en texto y enlaces. La puntuación pegada al final («…?o=web.») se queda fuera del enlace. */
export function trozosConEnlaces(mensaje: string): Trozo[] {
  const trozos: Trozo[] = [];
  let desde = 0;
  for (const m of mensaje.matchAll(ENLACE)) {
    const url = m[0].replace(/[.,;:!?)\]'’*]+$/, '');
    let u: URL;
    try { u = new URL(url); } catch { continue; }
    if (!NUESTRO.test(u.hostname) || u.username || u.port) continue;
    if (m.index > desde) trozos.push({ texto: mensaje.slice(desde, m.index) });
    // A la vista, sin «https://» ni la marca de origen; de la de reservas, solo el dominio: entera se partía en el móvil.
    const visible = u.hostname.startsWith('reservas.') ? u.hostname : u.hostname + u.pathname;
    trozos.push({ texto: visible.replace(/^www\./, '').replace(/\/$/, ''), url });
    desde = m.index + url.length;
  }
  if (desde < mensaje.length) trozos.push({ texto: mensaje.slice(desde) });
  return trozos;
}
