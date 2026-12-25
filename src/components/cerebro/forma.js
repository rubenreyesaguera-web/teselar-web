// La forma del cerebro: corteza con pliegues, cerebelo y tronco, hecha con matematicas (sin modelo 3D ni librerias).
// Tarda unas decimas: se calcula en trabajador.js, fuera del hilo de la pagina.
// `NM` es la cantidad de detalle (1 en ordenador, menos en movil) y `SITIO`, los nombres de las seis zonas.
export function creaForma(NM, SITIO) {
  let sem = 11;
  const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const PM = new Uint8Array(512);
  {
    const a = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) {
      const j = (az() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    for (let i = 0; i < 512; i++) PM[i] = a[i & 255];
  }
  const fd = (t) => t * t * t * (t * (t * 6 - 15) + 10),
    mz = (a, b, t) => a + (b - a) * t,
    gr = (h, x, y, z) => {
      h &= 15;
      const u = h < 8 ? x : y,
        v = h < 4 ? y : h === 12 || h === 14 ? x : z;
      return (h & 1 ? -u : u) + (h & 2 ? -v : v);
    };
  function ruido(x, y, z) {
    const X = Math.floor(x) & 255,
      Y = Math.floor(y) & 255,
      Z = Math.floor(z) & 255;
    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);
    const u = fd(x),
      v = fd(y),
      w = fd(z),
      A = PM[X] + Y,
      a = PM[A] + Z,
      b = PM[A + 1] + Z,
      B = PM[X + 1] + Y,
      c = PM[B] + Z,
      d = PM[B + 1] + Z;
    return mz(
      mz(mz(gr(PM[a], x, y, z), gr(PM[c], x - 1, y, z), u), mz(gr(PM[b], x, y - 1, z), gr(PM[d], x - 1, y - 1, z), u), v),
      mz(
        mz(gr(PM[a + 1], x, y, z - 1), gr(PM[c + 1], x - 1, y, z - 1), u),
        mz(gr(PM[b + 1], x, y - 1, z - 1), gr(PM[d + 1], x - 1, y - 1, z - 1), u),
        v,
      ),
      w,
    );
  }
  const sua = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  // Surcos: donde el ruido cruza el cero, la corteza se hunde
  function surco(x, y, z, f) {
    const q = 0.55 * ruido(x * 2.1 + 5, y * 2.1, z * 2.1),
      r = 0.55 * ruido(x * 2.1, y * 2.1 + 9, z * 2.1);
    return sua(0, 0.15, Math.abs(ruido(x * f + q * 2, y * f + r * 2, z * f + 3)));
  }
  const FORMA = [
    (a, b, c) => {
      let x = a * 1.05,
        y = b * 0.77,
        z = c * 0.64;
      if (y < -0.12) y = -0.12 + (y + 0.12) * 0.58;
      y += 0.05 * Math.cos(x * 2.2) - (x > 0 ? 0.07 * x * x : 0.02 * x * x);
      z *= 1 - 0.2 * Math.max(0, -x) * Math.max(0, -x) - 0.1 * Math.max(0, x) * x;
      z += Math.sign(c) * 0.035;
      const g = surco(x * 1.0, y * 1.15, z * 1.05, 4.9),
        fi = sua(0, 0.075, Math.abs(c)),
        k = 1 - 0.085 * (1 - g) ** 1.5;
      return [x * k, y * k - (b > 0 ? 0.13 * (1 - fi) : 0), z * k, g * (0.25 + 0.75 * fi)];
    },
    (a, b, c, s) => {
      let x = -0.16 + 0.6 * a,
        y = -0.33 + 0.25 * b - 0.05 * (a < 0 ? a * a * 0.6 : 0) + 0.09 * a,
        z = s * 0.38 + 0.25 * c;
      const g = surco(x * 0.95, y * 1.4, z * 1.1, 5),
        k = 1 - 0.13 * (1 - g) ** 1.5;
      return [-0.16 + (x + 0.16) * k, -0.33 + (y + 0.33) * k, s * 0.38 + (z - s * 0.38) * k, g];
    },
    (a, b, c) => {
      const e = Math.sin((b * 0.23 + 0.12 * a * a) * 88);
      const k = 1 + 0.022 * e;
      return [0.66 + 0.33 * a * k, -0.47 + 0.225 * b * k, 0.45 * c * k, 0.45 + 0.55 * sua(-0.6, 0.5, e)];
    },
    (a, b, c) => {
      const t = (b + 1) / 2;
      return [0.33 + 0.13 * (1 - t) + (0.1 + 0.025 * t) * a, -0.98 + 0.56 * t, (0.1 + 0.03 * t) * c, 0.6 + 0.4 * Math.sin(b * 9)];
    },
  ];
  const V = [],
    PUNTO = 11; // x,y,z, nx,ny,nz, surco, azar, región0-2 (y otras tres aparte)
  const V2 = [];
  const ANC = {
    clientes: [-0.82, 0.1, 0.38],
    decisiones: [-0.34, 0.6, 0.3],
    equipo: [0.42, 0.5, 0.34],
    web: [-0.42, -0.4, 0.62],
    precios: [0.22, 0.04, 0.62],
    normas: [0.86, 0.02, 0.3],
  };
  const reg = (x, y, z) =>
    SITIO.map((a) => {
      const q = ANC[a],
        d = Math.hypot(x - q[0], y - q[1], (z - q[2]) * 0.8);
      return Math.max(0, 1 - d / 0.46);
    });
  const SUP = [];
  function siembra(k, n, s) {
    const F = FORMA[k],
      ga = Math.PI * (3 - Math.sqrt(5));
    n = (n * NM) | 0;
    for (let i = 0; i < n; i++) {
      const v = 1 - (2 * (i + 0.5)) / n,
        r = Math.sqrt(1 - v * v),
        f = i * ga + az() * 0.35;
      let a = r * Math.cos(f),
        b = v + (az() - 0.5) * 0.02,
        c = r * Math.sin(f);
      const l = Math.hypot(a, b, c);
      a /= l;
      b /= l;
      c /= l;
      const p = F(a, b, c, s);
      if (p[3] < 0.5 && az() < 0.75) continue;
      // normal: con dos vecinos muy próximos
      let ux = -b,
        uy = a,
        uz = 0;
      const ul = Math.hypot(ux, uy) || 1;
      ux /= ul;
      uy /= ul;
      const wx = b * uz - c * uy,
        wy = c * ux - a * uz,
        wz = a * uy - b * ux,
        e = 0.022,
        m = (x, y, z) => {
          const q = Math.hypot(x, y, z);
          return F(x / q, y / q, z / q, s);
        },
        P1 = m(a + ux * e, b + uy * e, c),
        P2 = m(a + wx * e, b + wy * e, c + wz * e);
      const ax = P1[0] - p[0],
        ay = P1[1] - p[1],
        aZ = P1[2] - p[2],
        bx = P2[0] - p[0],
        by = P2[1] - p[1],
        bz = P2[2] - p[2];
      let nx = ay * bz - aZ * by,
        ny = aZ * bx - ax * bz,
        nz = ax * by - ay * bx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      if (nx * a + ny * b + nz * c < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
      const R = reg(p[0], p[1], p[2]);
      V.push(p[0], p[1], p[2], nx, ny, nz, p[3], az(), R[0], R[1], R[2]);
      V2.push(R[3], R[4], R[5]);
      if (k < 2 && i % 9 === 0) SUP.push(p);
    }
  }
  siembra(0, 15000);
  siembra(1, 3000, 1);
  siembra(1, 3000, -1);
  siembra(2, 2600);
  siembra(3, 500);
  // La corteza, como superficie: la rejilla empieza en la frente y acaba en la nuca
  const MA = [],
    MI = [];
  function malla(k, nu, nv, s) {
    const F = FORMA[k],
      b0 = MA.length / 13,
      S = [];
    nu = (nu * Math.sqrt(NM)) | 0;
    nv = (nv * Math.sqrt(NM)) | 0;
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const u = (Math.PI * i) / nu,
          v = (6.28318 * j) / nv,
          q = Math.sin(u);
        S.push(F(-Math.cos(u), q * Math.cos(v), q * Math.sin(v), s));
      }
    const N = S.map(() => [0, 0, 0]),
      w = nv + 1;
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * w + j,
          f = [
            [a, a + w, a + 1],
            [a + 1, a + w, a + w + 1],
          ];
        for (const [x, y, z] of f) {
          const A = S[x],
            B = S[y],
            C = S[z],
            e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
            g = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
            n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
          for (const o of [x, y, z]) for (let h = 0; h < 3; h++) N[o][h] += n[h];
          MI.push(b0 + x, b0 + y, b0 + z);
        }
      }
    for (let i = 0; i <= nu; i++) {
      const a = N[i * w],
        b = N[i * w + nv];
      for (let h = 0; h < 3; h++) a[h] = b[h] = a[h] + b[h];
    }
    const m = S[((nu / 2) | 0) * w],
      mn = N[((nu / 2) | 0) * w],
      si = mn[1] * (m[1] - (k === 0 ? 0 : k === 1 ? -0.33 : k === 2 ? -0.47 : -9)) < 0 ? -1 : 1;
    S.forEach((p, i) => {
      const n = N[i],
        l = (Math.hypot(...n) || 1) * si;
      MA.push(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, p[3], ...reg(p[0], p[1], p[2]));
    });
  }
  malla(0, 230, 200);
  malla(1, 90, 70, 1);
  malla(1, 60, 50, -1);
  malla(2, 70, 90);
  malla(3, 24, 20);
  // Polvo alrededor: da profundidad
  for (let i = 0; i < 420 * NM; i++) {
    const a = az() * 6.283,
      b = Math.acos(2 * az() - 1),
      r = 1.15 + az() * 0.7;
    V.push(
      r * Math.sin(b) * Math.cos(a) * 1.1,
      r * Math.cos(b) * 0.85,
      r * Math.sin(b) * Math.sin(a),
      0,
      0,
      0,
      -1,
      az(),
      0,
      0,
      0,
    );
    V2.push(0, 0, 0);
  }
  // Fibras por dentro: unen cada zona con las demás. x,y,z, recorrido, fase, zona A, zona B
  const FI = [],
    cerca = (q, k) =>
      SUP.map((p) => [Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), p])
        .sort((a, b) => a[0] - b[0])
        .slice(0, k)
        .map((x) => x[1]);
  const VEC = Object.fromEntries(SITIO.map((a) => [a, cerca(ANC[a], 70)])),
    VOZ = cerca([-1.05, -0.02, 0.12], 24);
  function fibra(p, q, A, B) {
    const fa = az(),
      hx = (az() - 0.5) * 0.9,
      hy = 0.12 + (az() - 0.5) * 0.75,
      hz = (az() - 0.5) * 0.5,
      b = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26,
        w = 1 - u;
      b.push(
        [0, 1, 2]
          .map(
            (j) =>
              w * w * w * p[j] +
              3 * w * w * u * (p[j] * 0.45 + [hx, hy, hz][j] * 0.55) +
              3 * w * u * u * (q[j] * 0.45 + [hx, hy, hz][j] * 0.55) +
              u * u * u * q[j],
          )
          .concat(u, fa, A, B),
      );
    }
    for (let i = 0; i < 26; i++) FI.push(...b[i], ...b[i + 1]);
  }
  SITIO.forEach((a, i) => {
    SITIO.forEach((b, j) => {
      if (j > i) for (let k = 0; k < 5 * NM; k++) fibra(VEC[a][(az() * 70) | 0], VEC[b][(az() * 70) | 0], i, j);
    });
    for (let k = 0; k < 6 * NM; k++) fibra(VOZ[(az() * 24) | 0], VEC[a][(az() * 70) | 0], 6, i);
  });
  for (let i = 0; i < 120 * NM; i++) fibra(SUP[(az() * SUP.length) | 0], SUP[(az() * SUP.length) | 0], 7, 7);

  {
    const n = V.length / PUNTO;
    for (let i = n - 1; i > 0; i--) {
      const j = (az() * (i + 1)) | 0;
      for (let k = 0; k < PUNTO; k++) {
        const x = V[i * PUNTO + k];
        V[i * PUNTO + k] = V[j * PUNTO + k];
        V[j * PUNTO + k] = x;
      }
      for (let k = 0; k < 3; k++) {
        const x = V2[i * 3 + k];
        V2[i * 3 + k] = V2[j * 3 + k];
        V2[j * 3 + k] = x;
      }
    }
  }

  return {
    V: new Float32Array(V),
    V2: new Float32Array(V2),
    MA: new Float32Array(MA),
    MI: new Uint16Array(MI),
    FI: new Float32Array(FI),
    VEC,
    VOZ,
    ANC,
    PUNTO,
  };
}
