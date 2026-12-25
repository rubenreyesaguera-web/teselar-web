// El dibujo de «Cómo trabajo» (ADR-131): cuatro teselas en grande. Tres ya estan puestas, que es lo que el cliente ya tiene, y
// la cuarta pasa de hueco a hoja, a trozos y a pieza encendida; por el centro llega el hilo que faltaba. Los cuatro pasos son
// un solo dibujo partido en cuatro ventanas de 310, para que los hilos casen de un paso al siguiente. Se sirve ya hecho.
const W = 310;
const LUZ = '#19e6cb';

const suave = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Los diez hilos de los lados en la ventana de un paso: se cierran al pasar por las teselas. */
function hilos(paso: number) {
  let d = '';
  for (let k = 0; k < 10; k++) {
    const lado = k < 5 ? -1 : 1;
    const n = k < 5 ? 4 - k : k - 5;
    for (let t = paso * W - 10; t <= (paso + 1) * W + 10; t += 10) {
      const cerca = Math.cos((t / W - 0.5) * 2 * Math.PI) / 2 + 0.5;
      const y = 100 + lado * ((22 - 10 * cerca) * (1 - 0.35 * suave(960, 1080, t)) + n * (12.5 - 6 * cerca));
      d += `${t === paso * W - 10 ? 'M' : 'L'}${t} ${y.toFixed(1)}`;
    }
  }
  return d;
}
const HILOS = [0, 1, 2, 3].map(hilos);

/** El hilo que faltaba: primero en puntos, luego a tramos y al final entero. [desde, hasta, en puntos] */
const TRAMOS: [number, number, boolean?][] = [
  [242, 384, true], [554, 588, true], [602, 642], [657, 688], [864, 893], [908, 935], [950, 1250],
];

function Cuarta({ paso }: { paso: number }) {
  if (paso === 0)
    return <rect x="53.2" y="53.2" width="41.6" height="41.6" rx="8" fill="none" stroke={LUZ} strokeWidth="2.4" strokeDasharray="5 5.5" />;
  if (paso === 1)
    return (
      <g transform="translate(51 51) rotate(-4 23 23)">
        <rect className="hojita" width="46" height="46" rx="8" fill="#fff" />
        <g stroke="#083c58" strokeWidth="3.8" strokeLinecap="round">
          <path d="M11 13h24M11 23h16" />
          <path d="M11 33h10" stroke="#00bfa5" />
        </g>
      </g>
    );
  if (paso === 2)
    return (
      <>
        {[[52, 52], [75, 52], [52, 75]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="21" height="21" rx="4.5" fill={LUZ} />
        ))}
        <rect x="76" y="76" width="19" height="19" rx="4" fill="none" stroke={LUZ} strokeWidth="2" strokeDasharray="3.5 3.5" />
      </>
    );
  return (
    <>
      <rect x="47" y="47" width="54" height="54" rx="13" fill={LUZ} opacity=".3" />
      <rect x="52" y="52" width="44" height="44" rx="9" fill={LUZ} />
    </>
  );
}

export function PasoTeselas({ paso }: { paso: number }) {
  const color = `hilo-paso-${paso}`;
  return (
    <div className="paso-dibujo" aria-hidden="true">
      <svg className="paso-hilos" viewBox={`${paso * W} 0 ${W} 200`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={color} gradientUnits="userSpaceOnUse" x1="0" x2={W * 4} y1="0" y2="0">
            <stop offset=".72" stopColor="#5b9dbd" />
            <stop offset=".86" stopColor={LUZ} />
          </linearGradient>
        </defs>
        <path d={HILOS[paso]} stroke={`url(#${color})`} strokeWidth="1.4" opacity=".5" />
        {TRAMOS.filter(([a, b]) => b > paso * W && a < (paso + 1) * W).map(([a, b, puntos]) => (
          <path key={a} d={`M${a} 100H${b}`} stroke={LUZ} strokeWidth={puntos ? 2.5 : 4} strokeLinecap="round" strokeDasharray={puntos ? '2 9' : undefined} />
        ))}
      </svg>
      <svg className="paso-teselas" viewBox="0 0 96 96">
        <rect x="-8" y="-8" width="112" height="112" rx="18" fill="#05283a" />
        <rect width="44" height="44" rx="9" fill="#2f7396" />
        <rect x="52" width="44" height="44" rx="9" fill="#3d86aa" />
        <rect y="52" width="44" height="44" rx="9" fill="#3a80a3" />
        <Cuarta paso={paso} />
      </svg>
    </div>
  );
}
