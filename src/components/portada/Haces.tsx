'use client';
// Los haces de hilos que bajan de seccion en seccion hasta la reserva (ADR-131, 25/12). Son adorno: aria-hidden y sin clics.
// Cada seccion dibuja los suyos a partir de donde han quedado sus piezas, y los rehace si cambia de tamano (girar el movil,
// filtrar el catalogo, cambiar de idioma) o cuando `content-visibility` la pinta por primera vez. Fuera de la vista, las
// luces se paran. Con «reducir movimiento» no hay luces, solo los hilos.
import { useEffect, useRef } from 'react';

type Punto = [number, number];
/** Un haz: de `a` a `b`, `n` hilos repartidos en `wa` px arriba y `wb` px abajo; `luces`, cuantos llevan un punto de luz;
 *  `k` y `k2`, lo que tarda en girar al salir y al llegar. */
type Haz = { a: Punto; b: Punto; n: number; wa: number; wb: number; luces?: number; k?: number; k2?: number };
type Dibujo = (seccion: HTMLElement, ancho: boolean) => Haz[];

/** Sitio de un elemento dentro de su seccion, sin contar las animaciones de entrada ni lo que sube al pasar el raton. */
function caja(el: HTMLElement, seccion: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== seccion; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y, cx: x + el.offsetWidth / 2, abajo: y + el.offsetHeight };
}
const uno = (en: ParentNode, sel: string) => en.querySelector<HTMLElement>(sel)!;
const todos = (en: ParentNode, sel: string) => [...en.querySelectorAll<HTMLElement>(sel)];

const DIBUJOS = {
  // De cada pieza del negocio a la de Teselar y, en el ordenador, de esta a la seccion siguiente. En el movil no baja
  // ninguno: pasaria por detras del texto.
  entrada: (s, ancho) => {
    const t = caja(uno(s, '.pieza-teselar'), s);
    const haces: Haz[] = todos(s, '.pieza').map((p) => {
      const c = caja(p, s);
      const x = t.cx + (c.cx - t.cx) * (ancho ? 0.28 : 0.3);
      return c.y < t.y
        ? { a: [c.cx, c.abajo], b: [x, t.y + 4], n: 9, wa: 50, wb: 34 }
        : { a: [x, t.abajo - 4], b: [c.cx, c.y], n: 9, wa: 34, wb: 50 };
    });
    if (ancho) haces.push({ a: [t.cx, t.abajo - 4], b: [t.cx, s.offsetHeight], n: 14, wa: 60, wb: 90, luces: 4 });
    return haces;
  },
  // A cada motivo, y del primero (el ultimo, en el movil) al catalogo.
  motivos: (s, ancho) => {
    const hojas = todos(s, '.valor').map((e) => caja(e, s));
    const haces: Haz[] = [];
    if (ancho) {
      const teselar = uno(document, '#hero .pieza-teselar');
      // Giran tarde, ya por debajo del texto, para no pasarle por detras.
      const x = caja(teselar, uno(document, '#hero')).cx;
      for (const h of hojas) haces.push({ a: [x, 0], b: [h.cx, h.y + 2], n: 12, wa: 90, wb: 110, k: 0.95, k2: 0.3 });
    } else {
      const texto = caja(uno(s, '.entradilla'), s);
      hojas.forEach((h, i) =>
        haces.push({ a: [h.cx, i ? hojas[i - 1].abajo : texto.abajo + 14], b: [h.cx, h.y + 2], n: 10, wa: 80, wb: 80, luces: 2 }));
    }
    const sale = hojas[ancho ? 0 : hojas.length - 1];
    if (sale) haces.push({ a: [sale.cx, sale.abajo], b: [carril(s, ancho), s.offsetHeight], n: 12, wa: 80, wb: ancho ? 26 : 12 });
    return haces;
  },
  // El carril que baja junto al catalogo, con un hexagono en cada servicio.
  catalogo: (s, ancho) => {
    const x = carril(s, ancho);
    const w = ancho ? 26 : 12;
    return [{ a: [x, 0], b: [x, caja(uno(s, '.catalogo'), s).abajo - 40], n: ancho ? 12 : 7, wa: w, wb: w, luces: 4 }];
  },
  // Paginas de servicio: a la hoja del precio y, en el ordenador, de esta a la de lo que incluye si es la seccion siguiente.
  precio: (s, ancho) => {
    const p = caja(uno(s, '.hoja-precio'), s);
    if (!ancho) return [{ a: [p.cx, caja(uno(s, '.para'), s).abajo + 14], b: [p.cx, p.y + 2], n: 12, wa: 200, wb: 90 }];
    const haces: Haz[] = [{ a: [p.cx + 60, 0], b: [p.cx, p.y + 2], n: 16, wa: 260, wb: 130, luces: 5 }];
    if (s.nextElementSibling?.querySelector('.hoja-lista'))
      haces.push({ a: [p.cx, p.abajo - 2], b: [p.cx, s.offsetHeight], n: 14, wa: 90, wb: 110 });
    return haces;
  },
  incluye: (s, ancho) => {
    const entrada = s.previousElementSibling as HTMLElement | null;
    const precio = entrada?.querySelector<HTMLElement>('.hoja-precio');
    if (!ancho || !entrada || !precio) return [];
    const x = caja(precio, entrada).cx;
    return [{ a: [x, 0], b: [x, caja(uno(s, '.hoja-lista'), s).y + 2], n: 14, wa: 110, wb: 190 }];
  },
  // Sectores y pueblos: bajan junto al titular hasta la hoja de la seccion siguiente; en el movil, solo el tramo corto entre el
  // texto y la hoja, para no pasar por detras de lo que se lee.
  llega: (s, ancho) => {
    const sigue = s.nextElementSibling as HTMLElement | null;
    if (!ancho || !sigue) return [];
    const x = caja(uno(sigue, '.hoja-destino'), sigue).cx;
    return [{ a: [Math.min(s.offsetWidth / 2 + 470, s.offsetWidth - 140), 0], b: [x, s.offsetHeight], n: 18, wa: 240, wb: 170, luces: 6, k: 0.75, k2: 0.35 }];
  },
  destino: (s, ancho) => {
    const h = caja(uno(s, '.hoja-destino'), s);
    if (ancho) return [{ a: [h.cx, 0], b: [h.cx, h.y + 2], n: 18, wa: 170, wb: 150 }];
    return [{ a: [h.cx, caja(uno(s, '.antes'), s).abajo + 14], b: [h.cx, h.y + 2], n: 12, wa: 200, wb: 90 }];
  },
  cierre: (s, ancho) => {
    const h = caja(uno(s, '.hoja-cierre'), s);
    const a: Punto = ancho ? [h.cx + 90, 0] : [h.cx, caja(uno(s, 'h2'), s).abajo + 14];
    return [{ a, b: [h.cx, h.y + 2], n: 18, wa: ancho ? 260 : 140, wb: 120, luces: 6, k: 0.6 }];
  },
  // El ultimo tramo, hasta la hoja de la reserva.
  reserva: (s, ancho) => {
    const r = caja(uno(s, '.hoja-reserva'), s);
    const a: Punto = ancho ? [r.cx + 90, 0] : [r.cx, caja(uno(s, '.entradilla'), s).abajo + 12];
    return [{ a, b: [r.cx, r.y + 2], n: 18, wa: ancho ? 260 : 120, wb: 120, luces: 6, k: 0.6 }];
  },
} satisfies Record<string, Dibujo>;

/** El centro del carril del catalogo: el mismo en las dos secciones que lo comparten. */
function carril(s: HTMLElement, ancho: boolean) {
  return caja(uno(s, '.ancho'), s).x + (ancho ? 31 : 10);
}

/** Azar con semilla: las luces salen repartidas y siempre igual. */
function azar(semilla: number) {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function trazos(haces: Haz[]) {
  const r = azar(77);
  let html = '';
  for (const { a, b, n, wa, wb, luces = 3, k = 0.5, k2 = k } of haces) {
    const cada = Math.ceil(n / luces);
    let hilos = '';
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5;
      const [x0, x1] = [a[0] + u * wa, b[0] + u * wb];
      const alto = b[1] - a[1];
      const d = `M${x0.toFixed(1)} ${a[1]}C${x0.toFixed(1)} ${(a[1] + alto * k).toFixed(1)} ${x1.toFixed(1)} ${(b[1] - alto * k2).toFixed(1)} ${x1.toFixed(1)} ${b[1]}`;
      hilos += d;
      if (i % cada === 1)
        html += `<path class="luz" pathLength="1" d="${d}" style="animation-duration:${(4 + r() * 4).toFixed(1)}s;animation-delay:-${(r() * 8).toFixed(1)}s"/>`;
    }
    html = `<path d="${hilos}"/>${html}`;
  }
  return html;
}

export function Haces({ de }: { de: keyof typeof DIBUJOS }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const seccion = svg?.parentElement;
    if (!svg || !seccion) return;
    const ancho = window.matchMedia('(min-width: 1024px)');
    const dibuja = () => {
      const html = trazos(DIBUJOS[de](seccion, ancho.matches));
      if (svg.dataset.d === html) return;
      svg.dataset.d = html;
      svg.innerHTML = html;
    };
    const medidas = new ResizeObserver(dibuja);
    medidas.observe(seccion);
    // La tipografia y el filtro del catalogo mueven las piezas sin cambiar siempre el alto de la seccion.
    seccion.querySelectorAll('.pieza-teselar, .valor, .catalogo, .hoja').forEach((e) => medidas.observe(e));
    const vista = new IntersectionObserver(([e]) => svg.toggleAttribute('data-quieto', !e.isIntersecting));
    vista.observe(seccion);
    return () => {
      medidas.disconnect();
      vista.disconnect();
    };
  }, [de]);

  return <svg ref={ref} className="haz" aria-hidden="true" />;
}
