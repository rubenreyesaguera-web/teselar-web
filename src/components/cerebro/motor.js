// El motor de la seccion: pinta el cerebro (WebGL propio), los cables y los cinco trabajos que se hacen delante de quien
// prueba. Se descarga solo cuando la seccion esta cerca (MontaCerebro.tsx). Nada de lo que se toca aqui sale del navegador.
import { NEGOCIOS, SITIOS } from './tipos';
import { creaForma } from './forma';
import { SH } from './sombras';
import { htmlDudas, htmlLista, htmlNotas, htmlPersona, htmlVoz } from './vista';

const ICONO = {
  clientes: 'M8 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM1.5 20c.4-4 3-6 6.5-6s6.1 2 6.5 6M16 4.3a3.5 3.5 0 010 6.4M18 14.3c2.6.8 4.2 2.7 4.5 5.7',
  decisiones: 'M12 21.5a9.5 9.5 0 100-19 9.5 9.5 0 000 19zM7.5 12.3l3 3 6-6.3',
  equipo: 'M12 11.5a4 4 0 100-8 4 4 0 000 8zM4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6',
  web: 'M2.5 4h19v16h-19zM2.5 9h19M6 6.5h.01M9 6.5h.01',
  precios: 'M12.5 2.5h9v9l-10 10-9-9zM17 7h.01',
  normas: 'M4 5.5l1.5 1.5L8 4M4 12l1.5 1.5L8 10.5M4 18.5L5.5 20 8 17M12 6h9M12 12.5h9M12 19h9',
};
const OTRA = 'otra'; // se ha tocado otra cosa mientras tanto

function pideForma(detalle) {
  return new Promise((listo) => {
    const aqui = () => listo(creaForma(detalle, SITIOS));
    try {
      const w = new Worker(new URL('./trabajador.js', import.meta.url));
      w.onmessage = (e) => {
        listo(e.data);
        w.terminate();
      };
      w.onerror = () => {
        w.terminate();
        aqui();
      };
      w.postMessage({ detalle, sitios: SITIOS });
    } catch {
      aqui();
    }
  });
}

/** Monta la seccion en `raiz` y devuelve la funcion que la para. */
export function monta(raiz, T) {
  const $ = (n) => raiz.querySelector(`[data-c="${n}"]`);
  const todos = (s, de = raiz) => [...de.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const movil = matchMedia('(max-width:767px)');
  const fin = new AbortController();
  const vigias = [];
  const vigila = (o) => {
    vigias.push(o);
    return o;
  };
  const oye = (donde, que, f, o = {}) => donde.addEventListener(que, f, { ...o, signal: fin.signal });
  const crea = (clase, html, padre, tipo = 'div') => {
    const e = document.createElement(tipo);
    if (tipo === 'button') e.type = 'button';
    e.className = clase;
    e.innerHTML = html;
    padre.append(e);
    return e;
  };

  /* ---- El negocio elegido y lo que ha cambiado quien lo prueba ---- */
  let sec = 0;
  let D = T.negocios[NEGOCIOS[0].id];
  let act = 0;
  let tanda = 0;
  let tocado = false;
  let modo = 'pregunta';
  let mirada = null;
  const est = { nota: false, precio: null };
  const N = () => NEGOCIOS[sec];
  const eur = T.cifra;
  const precioHoy = () => est.precio ?? N().precio[0];
  const etiqueta = (n) => `${D.precio}: ${eur(n)}${D.sufijoPrecio ?? ''}`;
  const filas = (a) => {
    if (a === 'clientes') return D.clientes;
    if (a === 'decisiones') return est.nota ? [D.acuerdos[0], T.seEncarga(D.experto), D.acuerdos[2]] : D.acuerdos;
    if (a === 'equipo') return D.equipo;
    if (a === 'web') return D.web;
    if (a === 'precios') return [etiqueta(precioHoy()), ...D.otrosPrecios];
    return T.normas;
  };

  /* ---- Las fichas ---- */
  const lista = $('lista');
  const lienzo = $('cables');
  const cg = $('red');
  const cx = lienzo.getContext('2d');
  const CAJA = {};
  const BORDE = {};
  const DESDE = {};
  let activa = [];
  let ini = -1e9;
  $('cosas').innerHTML = '';
  for (const a of SITIOS) {
    CAJA[a] = crea(
      'cosa',
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONO[a]}"/></svg><b>${T.sitios[a]}</b><span></span><span></span><span></span><em></em>`,
      $('cosas'),
      'button',
    );
    CAJA[a].onclick = () => explora(a);
  }

  /* ---- El dibujo ---- */
  let F = null; // la forma, cuando llega del trabajador
  let gl = null;
  let PR, FR, MR, HEBRA;
  let PROY = null;
  let detalle = 1;
  let tope = 2;
  let W = 0;
  let H = 0;
  let dp = 1;
  let visible = false;
  let G = {};
  let cuadro = 0;
  let previo = 0;
  let raton = [0, 0];
  const mira = [0, 0];
  const calor = SITIOS.map(() => 0);
  const t0 = performance.now();

  function preparaGL() {
    gl = cg.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return;
    const programa = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        gl.attachShader(p, h);
      }
      gl.linkProgram(p);
      const us = {};
      const as = {};
      return {
        p,
        u: (n) => (n in us ? us[n] : (us[n] = gl.getUniformLocation(p, n))),
        a: (n) => (n in as ? as[n] : (as[n] = gl.getAttribLocation(p, n))),
      };
    };
    const buzon = (d, tipo = gl.ARRAY_BUFFER) => {
      const b = gl.createBuffer();
      gl.bindBuffer(tipo, b);
      gl.bufferData(tipo, d, gl.STATIC_DRAW);
      return b;
    };
    PR = programa(SH.pv, SH.pf);
    FR = programa(SH.fv, SH.ff);
    MR = programa(SH.mv, SH.mf);
    MR.b = buzon(F.MA);
    MR.i = buzon(F.MI, gl.ELEMENT_ARRAY_BUFFER);
    MR.n = F.MI.length;
    PR.b = buzon(F.V);
    PR.b2 = buzon(F.V2);
    PR.n = F.V.length / F.PUNTO;
    FR.b = buzon(F.FI);
    FR.n = F.FI.length / 7;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  function mide() {
    const m = movil.matches;
    const r = lienzo.getBoundingClientRect();
    if (!r.width) return;
    dp = Math.min(devicePixelRatio || 1, m ? 2 : 1.5, tope);
    W = r.width;
    H = r.height;
    for (const c of [lienzo, cg]) {
      c.width = W * dp;
      c.height = H * dp;
    }
    const c = lista.getBoundingClientRect();
    const izq = m ? 0 : c.right - r.left + (W > 1180 ? 24 : 8);
    const an = W - izq - (m ? 0 : Math.max(0, (W - 1440) / 3));
    G = {
      x: izq + an * 0.5,
      y: m ? H * 0.49 : H * 0.51,
      s: m ? Math.min(W * 0.42, (H - 128) * 0.74) : Math.min(an * 0.4, Math.max(150, (H - 330) * 0.6)),
      ex: izq - 14,
      ey: G.ey || 0,
    };
    SITIOS.forEach((a, i) => {
      const e = CAJA[a];
      const x = izq + an * [0.18, 0.5, 0.82][i % 3] + (m ? [-8, 0, 8][i % 3] : 0);
      const y = i < 3 ? (m ? 35 : 78) : m ? H - 35 : H - 78;
      e.style.left = `${x}px`;
      e.style.top = `${y}px`;
      BORDE[a] = [x, i < 3 ? y + e.offsetHeight / 2 : y - e.offsetHeight / 2, i < 3 ? 1 : -1];
    });
  }

  const luz = document.createElement('canvas');
  luz.width = luz.height = 64;
  {
    const c = luz.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(200,255,245,1)');
    g.addColorStop(0.16, 'rgba(0,224,194,.6)');
    g.addColorStop(1, 'rgba(0,191,165,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }
  const curva = (a, b, u) => {
    const w = 1 - u;
    const k = Math.max(36, Math.abs(b[1] - a[1]) * 0.6) * a[2];
    return [
      w * w * w * a[0] + 3 * w * w * u * a[0] + 3 * w * u * u * b[0] + u * u * u * b[0],
      w * w * w * a[1] + 3 * w * w * u * (a[1] + k) + 3 * w * u * u * (b[1] - k * 0.35) + u * u * u * b[1],
    ];
  };
  const traza = (punto, d, f) => {
    cx.beginPath();
    for (let q = 0; q <= 18; q++) {
      const z = punto(d + ((f - d) * q) / 18);
      if (q) cx.lineTo(z[0], z[1]);
      else cx.moveTo(z[0], z[1]);
    }
    cx.stroke();
  };

  function pintaGL(s, e, giro) {
    const sueltaAtributos = () => {
      for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    };
    const usa = (q) => {
      sueltaAtributos();
      gl.useProgram(q.p);
      gl.uniform2f(q.u('uR'), W, H);
      gl.uniform2f(q.u('uC'), G.x, G.y);
      gl.uniform1f(q.u('uS'), G.s);
      gl.uniform1f(q.u('uT'), quieto ? 3 : s);
      gl.uniform1f(q.u('uE'), e / 1000);
      gl.uniform1f(q.u('uD'), dp);
      gl.uniform4f(q.u('uG'), ...giro);
      gl.uniform3f(q.u('uA'), calor[0], calor[1], calor[2]);
      gl.uniform3f(q.u('uB'), calor[3], calor[4], calor[5]);
    };
    const lee = (q, n, k, paso, desde) => {
      const l = q.a(n);
      if (l < 0) return;
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, k, gl.FLOAT, false, paso * 4, desde * 4);
    };
    gl.viewport(0, 0, cg.width, cg.height);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // La corteza
    usa(MR);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER, MR.b);
    lee(MR, 'p', 3, 13, 0);
    lee(MR, 'n', 3, 13, 3);
    lee(MR, 'g', 1, 13, 6);
    lee(MR, 'r1', 3, 13, 7);
    lee(MR, 'r2', 3, 13, 10);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, MR.i);
    gl.drawElements(gl.TRIANGLES, MR.n, gl.UNSIGNED_SHORT, 0);
    // Los puntos
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    usa(PR);
    gl.bindBuffer(gl.ARRAY_BUFFER, PR.b);
    lee(PR, 'p', 3, 11, 0);
    lee(PR, 'n', 3, 11, 3);
    lee(PR, 'q', 2, 11, 6);
    lee(PR, 'r1', 3, 11, 8);
    gl.bindBuffer(gl.ARRAY_BUFFER, PR.b2);
    lee(PR, 'r2', 3, 3, 0);
    gl.drawArrays(gl.POINTS, 0, Math.floor(PR.n * detalle));
    // Las fibras de dentro
    gl.disable(gl.DEPTH_TEST);
    usa(FR);
    gl.bindBuffer(gl.ARRAY_BUFFER, FR.b);
    lee(FR, 'p', 3, 7, 0);
    lee(FR, 'q', 4, 7, 3);
    gl.drawArrays(gl.LINES, 0, FR.n);
  }

  function pinta(t) {
    const dt = Math.min(0.2, (t - previo) / 1000);
    previo = t;
    const s = (t - t0) / 1000;
    const e = quieto ? 9999 : t - ini;
    mira[0] += (raton[0] - mira[0]) * 0.05;
    mira[1] += (raton[1] - mira[1]) * 0.05;
    const yw = (quieto ? 0.16 : 0.12 + 0.3 * Math.sin(s * 0.2)) + mira[0] * 0.28;
    const pt = 0.16 + (quieto ? 0 : 0.03 * Math.sin(s * 0.31)) + mira[1] * 0.16;
    const giro = [Math.cos(yw), Math.sin(yw), Math.cos(pt), Math.sin(pt)];
    const [co, se, ci, si] = giro;
    const pr = (p) => {
      const x = p[0] * co + p[2] * se;
      const z = -p[0] * se + p[2] * co;
      const y = p[1] * ci - z * si;
      const k = 3.6 / (3.6 - (p[1] * si + z * ci));
      return [G.x + x * k * G.s, G.y - y * k * G.s];
    };
    PROY = pr;
    SITIOS.forEach((a, i) => {
      const m = activa.includes(a) && t - DESDE[a] > (quieto ? -1 : 480) ? 1 : 0;
      calor[i] += (m - calor[i]) * (quieto ? 1 : 1 - Math.exp(-dt * 4.5));
    });
    if (gl) pintaGL(s, e, giro);
    cx.setTransform(dp, 0, 0, dp, 0, 0);
    cx.clearRect(0, 0, W, H);
    cx.lineCap = 'round';
    cx.globalCompositeOperation = 'lighter';
    // Cada ficha entra en su zona con un haz de hebras
    SITIOS.forEach((a, i) => {
      const on = activa.includes(a);
      const k = on ? (quieto ? 1 : Math.max(0, Math.min(1, (t - DESDE[a]) / 480))) : 0;
      const A0 = BORDE[a];
      HEBRA[a].forEach((h, j) => {
        const o = [A0[0] + (j - 4) * (movil.matches ? 2.2 : 5), A0[1], A0[2]];
        const b = pr(h);
        const punto = (u) => curva(o, b, u);
        cx.strokeStyle = 'rgba(96,170,205,.26)';
        cx.lineWidth = 1;
        traza(punto, 0, 1);
        if (k > 0) {
          cx.strokeStyle = 'rgba(0,214,185,.62)';
          cx.lineWidth = 1.3;
          traza(punto, 0, k);
        }
        if (!quieto && (on || j % 3 === 0)) {
          const z = punto((s * (on ? 0.62 : 0.17) * (1 + j * 0.05) + j * 0.37 + i * 0.21) % 1);
          const r = on && k === 1 ? 7 : 4;
          cx.drawImage(luz, z[0] - r, z[1] - r, 2 * r, 2 * r);
        }
        cx.beginPath();
        cx.arc(b[0], b[1], 1.8, 0, 6.283);
        cx.fillStyle = k > 0 ? '#8dffee' : 'rgba(150,206,232,.8)';
        cx.fill();
      });
    });
    // La pregunta entra en el cerebro
    if (!movil.matches && modo === 'pregunta') {
      const c = lienzo.getBoundingClientRect();
      const g = lista.children[act].firstChild.getBoundingClientRect();
      G.ey = g.top + g.height / 2 - c.top;
      F.VOZ.slice(0, 9).forEach((h, j) => {
        const b = pr(h);
        const k = Math.min(1, e / 420);
        const m = (b[0] - G.ex) * 0.5;
        const p = (u) => {
          const w = 1 - u;
          return [
            w * w * w * G.ex + 3 * w * w * u * (G.ex + m) + 3 * w * u * u * (b[0] - m) + u * u * u * b[0],
            w * w * w * G.ey + 3 * w * w * u * G.ey + 3 * w * u * u * b[1] + u * u * u * b[1],
          ];
        };
        cx.strokeStyle = 'rgba(0,224,194,.5)';
        cx.lineWidth = 1.2;
        traza(p, 0, k);
        if (!quieto) {
          const z = p(((s * 0.7 + j * 0.29) % 1) * k);
          cx.drawImage(luz, z[0] - 6, z[1] - 6, 12, 12);
        }
      });
    }
    cx.globalCompositeOperation = 'source-over';
  }

  // Si el aparato va justo, menos puntos y menos resolucion, hasta que vaya suelto
  let antes = 0;
  let suma = 0;
  let cuenta = 0;
  function mideRitmo(t) {
    const d = t - antes;
    antes = t;
    if (d > 250) return;
    suma += d;
    if (++cuenta < 45) return;
    const m = suma / cuenta;
    suma = cuenta = 0;
    if (m > 26 && detalle > 0.4) {
      detalle *= 0.72;
      tope = Math.max(1, tope * 0.75);
      mide();
    }
  }
  function bucle(t) {
    cuadro = 0;
    if (!F || !visible || document.hidden || !W || fin.signal.aborted) return;
    mideRitmo(t);
    pinta(t);
    if (!quieto) cuadro = requestAnimationFrame(bucle);
  }
  const arranca = () => {
    if (!cuadro) cuadro = requestAnimationFrame(bucle);
  };
  vigila(
    new IntersectionObserver((e) => {
      visible = e[e.length - 1].isIntersecting;
      if (visible) arranca();
    }),
  ).observe(lienzo);
  oye(document, 'visibilitychange', arranca);
  oye(cg, 'webglcontextlost', () => {
    gl = null;
  });
  if (matchMedia('(hover:hover)').matches) {
    oye($('escena'), 'pointermove', (e) => {
      raton = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
    });
  }

  /* ---- Las piezas de un trabajo ---- */
  const espera = (ms) => new Promise((r) => setTimeout(r, quieto ? 0 : ms));
  const vale = (id) => {
    if (id !== tanda) throw OTRA;
  };
  const sigue = async (f) => {
    try {
      await f();
    } catch (e) {
      if (e !== OTRA) throw e;
    }
  };
  function limpia() {
    activa = [];
    todos('.vuelo').forEach((e) => e.remove());
    for (const a of SITIOS) {
      const c = CAJA[a];
      const f = filas(a);
      c.className = 'cosa';
      todos('span', c).forEach((x, k) => {
        x.className = '';
        x.textContent = f[k];
      });
      c.lastChild.textContent = '';
    }
  }
  // Se enciende una zona y se marca la linea que aporta
  function enciende(a, k, x, corto) {
    DESDE[a] = performance.now();
    if (!activa.includes(a)) activa.push(a);
    const c = CAJA[a];
    const l = todos('span', c)[k];
    c.classList.add('on');
    l.className = 'si';
    if (x) l.textContent = x;
    c.lastChild.textContent = corto || l.textContent;
    arranca();
    return l;
  }
  // El dato sale de la ficha, cruza el cerebro y llega a la hoja (o al reves)
  async function vuela(a, texto, destino, id, alReves) {
    if (quieto || !PROY) return;
    const c = lienzo.getBoundingClientRect();
    const fr = CAJA[a].getBoundingClientRect();
    const z = PROY(F.ANC[a]);
    const m = PROY([0, 0.02, 0.2]);
    const d = destino.getBoundingClientRect();
    const h = crea('vuelo', texto, raiz);
    const w = h.offsetWidth;
    const alto = h.offsetHeight;
    const P = [
      [fr.left + fr.width / 2, fr.top + fr.height / 2, 0.9],
      [c.left + z[0], c.top + z[1], 0.42],
      [c.left + m[0], c.top + m[1], 0.34],
      [d.left + Math.min(w, d.width) / 2 + 4, d.top + d.height / 2, 1],
    ];
    if (alReves) P.reverse();
    const en = (i, u, k) => {
      const q = (j) => P[Math.max(0, Math.min(3, j))][k];
      const [a0, b, e, f] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      return 0.5 * (2 * b + (e - a0) * u + (2 * a0 - 5 * b + 4 * e - f) * u * u + (3 * b - a0 - 3 * e + f) * u * u * u);
    };
    const pasos = [];
    for (let n = 0; n <= 30; n++) {
      const v = Math.min(2.9999, n / 10);
      const i = Math.floor(v);
      const u = v - i;
      pasos.push({
        transform: `translate(${en(i, u, 0) - w / 2}px,${en(i, u, 1) - alto / 2}px) scale(${Math.max(0.3, en(i, u, 2))})`,
        opacity: n === 0 ? 0 : 1,
      });
    }
    try {
      await h.animate(pasos, { duration: 1050, easing: 'cubic-bezier(.45,.05,.35,1)' }).finished;
    } catch {
      // se ha quitado antes de llegar
    }
    h.remove();
    vale(id);
  }
  const fila = (h, n) => crea('fila', `<dt>${n}</dt><dd></dd>`, h.dl);
  const pon = (f, x) => {
    f.lastChild.innerHTML = x;
    f.classList.remove('llega');
    void f.offsetWidth;
    f.classList.add('llega');
  };
  const paso = (h, x, va = true) => {
    h.p.textContent = x;
    h.classList.toggle('va', va);
  };
  const botones = (h, L) => {
    const d = crea('toca', '', h);
    for (const [x, f, principal] of L) {
      crea(principal ? 'si5' : '', x, d, 'button').onclick = () => {
        tocado = true;
        f();
      };
    }
    // Solo si ya lo esta usando: que lo que toca decidir no quede por debajo de la pantalla
    const v = (h.closest('.hoja5') || h).getBoundingClientRect();
    const sobra = v.bottom + 14 - innerHeight;
    if (tocado && sobra > 0 && v.top < innerHeight) scrollBy({ top: sobra, behavior: quieto ? 'auto' : 'smooth' });
    return d;
  };
  function hoja(i) {
    const r = lista.children[i].lastChild;
    r.querySelector('.hoja5')?.remove();
    const h = crea(i === 0 ? 'hoja5 alta' : 'hoja5', '', r);
    r.prepend(h);
    h.p = crea('paso', '', h);
    h.p.setAttribute('role', 'status');
    h.dl = crea('', '', h, 'dl');
    return h;
  }
  async function trae(h, a, k, dice, f, x, id) {
    paso(h, dice);
    const l = enciende(a, k);
    await espera(420);
    vale(id);
    await vuela(a, l.textContent, f.lastChild, id);
    pon(f, x);
    await espera(260);
    vale(id);
  }

  /* ---- Los cinco trabajos ---- */
  const TRABAJO = [
    // 1. La nota de voz
    async (h, id) => {
      const L = todos('span', CAJA.decisiones)[0];
      const antesDecia = L.textContent;
      L.textContent = T.sinApuntar;
      const v = crea('voz5', htmlVoz(D), h);
      h.insertBefore(v, h.dl);
      paso(h, T.paso.escucha);
      v.classList.add('suena');
      await espera(3200);
      vale(id);
      paso(h, T.paso.separa);
      v.classList.add('leida');
      const datos = [];
      for (const [n, x] of [[T.fila.cliente, D.clientes[0]], [T.fila.acuerdo, D.acuerdo], [T.fila.motivo, D.motivo], [T.fila.pendiente, D.pendiente]]) {
        const f = fila(h, n);
        pon(f, x);
        datos.push(f.lastChild);
        await espera(420);
        vale(id);
      }
      paso(h, T.paso.vistoBueno, false);
      const guarda = () =>
        sigue(async () => {
          b.remove();
          paso(h, T.paso.coloca);
          ini = performance.now();
          await vuela('clientes', D.clientes[0], datos[0], id, true);
          enciende('clientes', 0);
          await vuela('decisiones', antesDecia, datos[1], id, true);
          enciende('decisiones', 0, antesDecia);
          await espera(500);
          vale(id);
          paso(h, T.paso.guardado, false);
          botones(h, [[T.boton.queAcordamos, () => pregunta(1, true), true]]);
        });
      const b = botones(h, [[T.boton.guarda, guarda, true], [T.boton.repite, () => pregunta(0, true)]]);
    },
    // 2. Lo acordado
    async (h, id) => {
      const [c, d, m] = [fila(h, T.fila.cliente), fila(h, T.fila.acuerdo), fila(h, T.fila.motivo)];
      await trae(h, 'clientes', 0, T.paso.buscaCliente, c, D.clientes[0], id);
      await trae(h, 'decisiones', 0, T.paso.leeDecidido, d, D.acuerdo, id);
      paso(h, T.paso.porQue, false);
      const porQue = () =>
        sigue(async () => {
          b.remove();
          await trae(h, 'decisiones', 0, T.paso.vaAlDia, m, D.motivo, id);
          paso(h, T.hablado(D.dia), false);
          botones(h, [[D.encargo.replace(/[«».“”]/g, ''), () => pregunta(2, true), true]]);
        });
      const b = botones(h, [[T.boton.porQue, porQue, true]]);
    },
    // 3. El documento, con lo acordado y los precios de hoy
    async (h, id) => {
      const cifras = N().lineas(precioHoy());
      const R = D.documento.map(([n, x = ''], i) => [n, cifras[i] === null ? x : eur(cifras[i]) + x, N().fuentes[i]]);
      const L = R.map((r) => fila(h, r[0]));
      const z = fila(h, D.falta.rotulo);
      paso(h, T.paso.buscaCliente);
      enciende('clientes', 0);
      await espera(600);
      vale(id);
      for (const [i, [, x, de]] of R.entries()) {
        if (de) await trae(h, de, 0, de === 'precios' ? T.paso.miraPrecio : T.paso.leeAcordado, L[i], x, id);
        else {
          pon(L[i], x);
          await espera(380);
          vale(id);
        }
      }
      enciende('normas', 0);
      await espera(500);
      vale(id);
      z.classList.add('hueca');
      paso(h, T.faltaDato(D.falta.pregunta), false);
      const elige = (s) =>
        sigue(async () => {
          b.remove();
          z.classList.remove('hueca');
          pon(z, s);
          await espera(400);
          vale(id);
          paso(h, T.paso.teTocaLeer, false);
          const envia = () => {
            e.remove();
            paso(h, T.paso.enviado, false);
            botones(h, [[T.boton.siCambia, () => pregunta(3, true), true]]);
          };
          const e = botones(h, [[T.boton.leido, envia, true], [T.boton.corrige, () => pregunta(2, true)]]);
        });
      const b = botones(z.lastChild, D.falta.opciones.map((s) => [s, () => elige(s)]));
    },
    // 4. Un precio, en todos los sitios
    async (h, id) => {
      const [, salto, minimo, maximo] = N().precio;
      const hoy = precioHoy();
      const S = [['web', 0, D.web[0]], ['web', 1, D.web[1]], ['web', 2, D.web[2]], ['clientes', 0, mayusculaDe(D.documentosNuevos)]];
      let nuevo = hoy;
      let vez = 0;
      let acciones;
      const pz = crea('precio', '', h);
      h.insertBefore(pz, h.dl);
      const boton = (signo, aria, d) => {
        const b = crea('', signo, crea('toca', '', pz), 'button');
        b.setAttribute('aria-label', aria);
        b.onclick = () => {
          tocado = true;
          cambia(d);
        };
      };
      boton('−', T.baja(eur(salto)), -salto);
      const n = crea('', eur(hoy), pz, 'b');
      n.setAttribute('aria-live', 'polite');
      boton('+', T.sube(eur(salto)), salto);
      crea('', D.precio + (D.sufijoPrecio ?? ''), pz, 'span');
      const L = S.map((s) => fila(h, s[2]));
      L.forEach((f) => {
        f.lastChild.textContent = eur(hoy);
      });
      enciende('precios', 0);
      paso(h, T.paso.cambiaTu, false);
      async function cambia(d) {
        nuevo = Math.max(minimo, Math.min(maximo, nuevo + d));
        n.textContent = eur(nuevo);
        const v = ++vez;
        const vieja = () => v !== vez || id !== tanda;
        acciones?.remove();
        await espera(420);
        if (vieja()) return;
        paso(h, T.paso.buscaDonde);
        enciende('precios', 0, etiqueta(nuevo));
        ini = performance.now();
        for (const [i, s] of S.entries()) {
          await espera(300);
          if (vieja()) return;
          enciende(s[0], s[1], null, s[0] === 'web' ? T.enLosTres(eur(nuevo)) : null);
          await espera(260);
          if (vieja()) return;
          pon(L[i], nuevo === hoy ? eur(hoy) : `<s>${eur(hoy)}</s> ${eur(nuevo)}`);
        }
        if (nuevo === hoy) return paso(h, T.paso.comoEstaba, false);
        paso(h, T.paso.cambiado, false);
        const publica = () => {
          est.precio = nuevo;
          acciones.remove();
          pz.querySelectorAll('button').forEach((b) => b.setAttribute('disabled', ''));
          L.forEach((f) => pon(f, eur(nuevo)));
          paso(h, T.paso.publicado, false);
          botones(h, [[D.verDocumento, () => pregunta(2, true), true], [T.boton.queMas, () => pregunta(4, true)]]);
        };
        acciones = botones(h, [[T.boton.revisado, publica, true], [T.boton.deja, () => pregunta(3, true)]]);
      }
    },
    // 5. Lo que no esta apuntado, y el paso a IKEA
    async (h, id) => {
      const [total, si, no] = N().mes;
      const [a, b, c, d] = [T.fila.web, T.fila.contestadas, T.fila.sinContestar, T.fila.preguntan].map((x) => fila(h, x));
      const duda = D.duda;
      const [abre, cierra] = [D.voz.charAt(0), D.voz.slice(-1)];
      await trae(h, 'web', 2, T.paso.miraWeb, a, T.preguntasMes(total), id);
      await trae(h, 'precios', 0, T.paso.haContestado, b, `${si}: ${D.contestadas}`, id);
      paso(h, T.paso.junta);
      pon(c, T.mismas(no));
      await espera(900);
      vale(id);
      d.classList.add('ojo');
      pon(d, abre + duda + cierra);
      await espera(500);
      vale(id);
      paso(h, T.paso.quienLoSabe, false);
      const loSabe = () =>
        sigue(async () => {
          x.remove();
          ini = performance.now();
          h.dl.innerHTML = '';
          const [q, p, r] = [T.fila.loSabe, T.fila.unCliente, T.fila.laIA].map((y) => fila(h, y));
          await trae(h, 'equipo', 0, T.paso.loApunta, q, D.sabe, id);
          est.nota = true;
          enciende('decisiones', 1, T.seEncarga(D.experto));
          pon(p, abre + duda + cierra);
          await espera(700);
          vale(id);
          await trae(h, 'web', 2, T.paso.yaSabe, r, D.pasa, id);
          paso(h, T.avisaA(D.experto), false);
          botones(h, [[T.boton.grande, () => $('grande').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }), true]]);
        });
      const nadie = () => {
        x.remove();
        paso(h, T.paso.sigueSinSaber, false);
      };
      const x = botones(h, [[T.loSabe(D.experto), loSabe, true], [T.boton.nadie, nadie]]);
    },
  ];

  /* ---- Preguntar y mirar una ficha ---- */
  // Al cargar, el primer trabajo espera a que se vea la hoja
  const aLaVista = (h) =>
    new Promise((r) => {
      const o = vigila(
        new IntersectionObserver(
          (e) => {
            if (!e.some((x) => x.isIntersecting)) return;
            o.disconnect();
            setTimeout(r, quieto ? 0 : 450);
          },
          { threshold: 0.4 },
        ),
      );
      o.observe(h);
    });
  function pregunta(i, mueve) {
    const id = ++tanda;
    act = i;
    modo = 'pregunta';
    limpia();
    ini = performance.now();
    [...lista.children].forEach((l, j) => {
      l.firstChild.setAttribute('aria-expanded', i === j);
      l.lastChild.hidden = i !== j;
    });
    const h = hoja(i);
    if (i === 0) paso(h, T.paso.escucha, false);
    arranca();
    if (mueve) {
      const y = lista.children[i].getBoundingClientRect();
      const behavior = quieto ? 'auto' : 'smooth';
      if (movil.matches) scrollBy({ top: y.top - (matchMedia('(max-height:680px)').matches ? 8 : $('fija').offsetHeight + 6), behavior });
      else if (y.bottom > innerHeight - 16) scrollBy({ top: Math.min(y.bottom - innerHeight + 24, y.top - 104), behavior });
    }
    sigue(async () => {
      await (mueve ? espera(650) : aLaVista(h));
      vale(id);
      await TRABAJO[i](h, id);
    });
  }
  function explora(a) {
    if (modo === 'explora' && mirada === a) return pregunta(act);
    const id = ++tanda;
    modo = 'explora';
    mirada = a;
    limpia();
    ini = performance.now();
    const v = lista.children[act].lastChild.querySelector('.hoja5');
    if (v?.p) {
      todos('.toca', v).forEach((e) => e.remove());
      paso(v, T.pausa(T.sitios[a]), false);
      botones(v, [[T.boton.volver, () => pregunta(act), true]]);
    }
    DESDE[a] = performance.now();
    activa = [a];
    CAJA[a].classList.add('on');
    const unidas = Object.entries(T.une[a]);
    CAJA[a].lastChild.textContent = T.conecta(unidas.length);
    arranca();
    unidas.forEach(async ([b, x], i) => {
      await espera(420 + i * 260);
      if (id === tanda) enciende(b, 0, x).parentNode.classList.add('une');
    });
  }

  const pintaLista = () => {
    lista.innerHTML = htmlLista(T, D, N().mes[2]);
    [...lista.children].forEach((l, i) => {
      l.firstChild.onclick = () => {
        tocado = true;
        pregunta(i, true);
      };
    });
  };
  const botonesSector = [...$('sectores').children];
  botonesSector.forEach((b, i) => {
    b.onclick = () => {
      if (i === sec) return;
      sec = i;
      D = T.negocios[N().id];
      est.nota = false;
      est.precio = null;
      botonesSector.forEach((x, j) => x.setAttribute('aria-pressed', j === i));
      $('persona').textContent = htmlPersona(D);
      pintaLista();
      pintaAbajo();
      pregunta(0);
    };
  });

  /* ---- En tu empresa ---- */
  const dudas = $('dudas');
  const ayuda = $('ayuda');
  const ayudas = [...$('ayudas').children];
  let vezAyuda = 0;
  function pintaAbajo() {
    vezAyuda++;
    $('donde').textContent = T.tuya.ejemplo(D.en);
    dudas.innerHTML = htmlDudas(D);
    const cada = todos('.duda', dudas);
    cada.forEach((e) => {
      e.firstChild.onclick = () => {
        const abre = e.lastChild.hidden;
        cada.forEach((x) => {
          const si = x === e && abre;
          x.firstChild.setAttribute('aria-expanded', si);
          x.lastChild.hidden = !si;
        });
      };
    });
    ayudas.forEach((b) => b.setAttribute('aria-pressed', false));
    $('paso6').textContent = T.tuya.ayudas.rotulo;
    ayuda.innerHTML = htmlNotas(D);
  }
  ayudas.forEach((b, k) => {
    b.onclick = async () => {
      const v = ++vezAyuda;
      ayudas.forEach((x) => x.setAttribute('aria-pressed', x === b));
      if (k === 1) {
        $('paso6').textContent = T.tuya.ayudas.formato;
        ayuda.innerHTML = `<div class="lamina"><b>${D.lamina[0]}</b><div><span>${T.tuya.ayudas.propuesta(D.lamina[1])}</span><strong>${D.lamina[2]}</strong></div></div>`;
        return;
      }
      $('paso6').textContent = T.tuya.ayudas.leyendo;
      ayuda.innerHTML = htmlNotas(D);
      await espera(350);
      if (v !== vezAyuda) return;
      ayuda.firstChild.classList.add('lee');
      await espera(1300);
      if (v !== vezAyuda) return;
      $('paso6').textContent = T.tuya.ayudas.pendiente;
      ayuda.innerHTML = D.tareas
        .map(([q, x], i) => `<div class="sale" style="animation-delay:${i * 110}ms"><span>${q}</span><b>${x}</b></div>`)
        .join('');
    };
  });
  const P = T.tuya.permisos;
  [...$('permisos').children].forEach((b, i) => {
    b.onclick = () => {
      const s = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', s);
      $('ve').textContent = s ? P.si(P.lista[i][1]) : P.no(P.lista[i][1]);
    };
  });
  const quien = [...$('quien').children];
  quien.forEach((b, i) => {
    b.onclick = () => {
      quien.forEach((x) => x.setAttribute('aria-pressed', x === b));
      $('ve').textContent = i ? P.soloYo : P.todos;
    };
  });
  $('abreTess').onclick = () => window.dispatchEvent(new Event('abre-tess'));

  // Las fibras que bajan del cerebro a cada hoja
  const S = $('fibras');
  function pintaFibras() {
    const r = S.getBoundingClientRect();
    const ancho = innerWidth > 1180;
    let t = '';
    todos('.h6').forEach((e, i) => {
      const q = e.getBoundingClientRect();
      const x = q.left - r.left + q.width / 2;
      const y = q.top - r.top;
      const arriba = ancho ? -4 : i ? y - 58 : $('donde').getBoundingClientRect().bottom - r.top + 12;
      for (let j = 0; j < 9; j++) {
        const o = (j - 4) * (ancho ? 7 : 5);
        const x0 = ancho ? r.width * 0.7 + (j - 4) * 3 + (i - 1) * 14 : x + o * 0.35;
        const k = (y - arriba) * (ancho ? 0.98 : 0.62);
        const k2 = (y - arriba) * (ancho ? 0.34 : 0.62);
        const d = `M${x0} ${arriba}C${x0} ${arriba + k} ${x + o} ${y - k2} ${x + o} ${y}`;
        t += `<path d="${d}"/>`;
        if (j % 2 === 0 && !quieto) {
          t += `<path class="luz5" pathLength="1" d="${d}" style="animation-duration:${2.6 + ((j * 7 + i * 3) % 5) * 0.5}s;animation-delay:-${((j * 13 + i * 5) % 7) * 0.45}s"/>`;
        }
      }
    });
    S.innerHTML = t;
  }
  vigila(new ResizeObserver(pintaFibras)).observe($('tuya'));

  /* ---- A lo grande: 8.500 puntos, uno por persona ---- */
  {
    const c = $('puntos');
    const x = c.getContext('2d');
    const TODOS = 8500;
    let empieza = 0;
    let puntos = [];
    let radio = 1;
    let ancho = 0;
    const coloca = () => {
      const w = c.clientWidth;
      const h = c.clientHeight;
      const d = Math.min(2, devicePixelRatio || 1);
      if (!w) return;
      ancho = w;
      c.width = w * d;
      c.height = h * d;
      x.setTransform(d, 0, 0, d, 0, 0);
      const p = Math.sqrt((w * h) / TODOS) * 0.985;
      const n = Math.floor(w / p);
      puntos = Array.from({ length: TODOS }, (_, i) => [((i % n) + 0.5) * (w / n), (Math.floor(i / n) + 0.5) * p]);
      radio = p * 0.27;
    };
    const dibuja = (k) => {
      if (!ancho) return;
      const h = c.clientHeight;
      const R = Math.hypot(ancho, h) * k;
      x.clearRect(0, 0, ancho, h);
      for (const [on, color] of [[false, 'rgba(96,170,205,.22)'], [true, '#12a893']]) {
        x.fillStyle = color;
        x.beginPath();
        puntos.forEach(([a, b], i) => {
          if (!i || Math.hypot(a, b) < R !== on) return;
          x.moveTo(a + radio, b);
          x.arc(a, b, radio, 0, 6.3);
        });
        x.fill();
      }
      const [a, b] = puntos[0];
      x.fillStyle = '#fff';
      x.beginPath();
      x.arc(a + 2, b + 2, Math.max(3.5, radio * 3), 0, 6.3);
      x.fill();
    };
    const anda = (t) => {
      if (fin.signal.aborted) return;
      empieza ||= t;
      const k = Math.min(1, (t - empieza) / 2200);
      dibuja(k * k * (3 - 2 * k));
      if (k < 1) requestAnimationFrame(anda);
    };
    coloca();
    dibuja(quieto ? 1 : 0);
    if (!quieto) {
      const o = vigila(
        new IntersectionObserver(
          (e) => {
            if (!e.some((y) => y.isIntersecting)) return;
            o.disconnect();
            requestAnimationFrame(anda);
          },
          { threshold: 0.35 },
        ),
      );
      o.observe(c);
    }
    vigila(
      new ResizeObserver(() => {
        if (c.clientWidth === ancho) return;
        coloca();
        dibuja(quieto || empieza ? 1 : 0);
      }),
    ).observe(c);
  }

  /* ---- En marcha ---- */
  // En el movil, mientras se usa el cerebro, la barra de arriba y los botones de abajo se apartan (cerebro.css): si no, no cabe
  vigila(
    new IntersectionObserver(
      (e) => {
        document.documentElement.toggleAttribute('data-cerebro', e[e.length - 1].isIntersecting);
      },
      { rootMargin: '-45% 0px -45% 0px' },
    ),
  ).observe($('escena'));
  pintaLista();
  pintaAbajo();
  limpia();
  mide();
  pregunta(0);
  vigila(
    new ResizeObserver(() => {
      mide();
      arranca();
    }),
  ).observe($('fija'));
  document.fonts.ready.then(() => {
    mide();
    arranca();
  });
  pideForma(movil.matches ? 0.62 : 1).then((f) => {
    if (fin.signal.aborted) return;
    F = f;
    HEBRA = Object.fromEntries(SITIOS.map((a) => [a, F.VEC[a].filter((_, i) => i % 8 === 0)]));
    preparaGL();
    mide();
    raiz.dataset.listo = '';
    arranca();
  });

  return () => {
    fin.abort();
    tanda++;
    cancelAnimationFrame(cuadro);
    vigias.forEach((o) => o.disconnect());
    document.documentElement.removeAttribute('data-cerebro');
  };
}

// «los presupuestos nuevos» → «Presupuestos nuevos»: en la hoja va sin articulo
function mayusculaDe(s) {
  const x = s.replace(/^(los|el|als|a l’|the) ?/, '');
  return x.charAt(0).toUpperCase() + x.slice(1);
}
