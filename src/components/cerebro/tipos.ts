// Textos y cuentas de la seccion «como trabaja la IA en tu empresa» (ADR-126, addenda del 25/12). Seis negocios inventados
// que hacen los mismos cinco trabajos. Lo que es numero vive aqui, una sola vez; las palabras, en es.ts, ca.ts y en.ts.
export type Sitio = 'clientes' | 'decisiones' | 'equipo' | 'web' | 'precios' | 'normas';
export const SITIOS: Sitio[] = ['clientes', 'decisiones', 'equipo', 'web', 'precios', 'normas'];
export type Tres = [string, string, string];
export type IdNegocio = 'instalaciones' | 'reformas' | 'taller' | 'inmobiliaria' | 'gestoria' | 'peluqueria';

/** Lo que cambia de un idioma a otro en cada negocio. */
export interface TextosNegocio {
  nombre: string;
  /** «en la peluquería» */
  en: string;
  /** Quien sabe lo que la IA no sabe */
  experto: string;
  clientes: Tres;
  acuerdos: Tres;
  equipo: Tres;
  web: Tres;
  /** El cliente del ejemplo, con su articulo: «el Hotel del paseo» */
  cliente: string;
  voz: string;
  acuerdo: string;
  motivo: string;
  pendiente: string;
  dia: string;
  recuerdo: string;
  encargo: string;
  /** Lo que se prepara: rotulo y, detras de la cifra (o en su lugar), el texto */
  documento: [string, string?][];
  falta: { rotulo: string; pregunta: string; opciones: Tres };
  precio: string;
  sufijoPrecio?: string;
  otrosPrecios: [string, string];
  donde: string;
  documentosNuevos: string;
  verDocumento: string;
  contestadas: string;
  duda: string;
  sabe: string;
  pasa: string;
  dudas: [string, string][];
  /** Con <mark> lo que queda pendiente */
  notas: string;
  tareas: [string, string][];
  lamina: Tres;
}

export interface Textos {
  cifra: (n: number) => string;
  titulo: string;
  entrada: string;
  elige: string;
  pie: string;
  ariaCerebro: string;
  sitios: Record<Sitio, string>;
  normas: Tres;
  /** Al tocar una ficha: con que esta conectada y para que */
  une: Record<Sitio, Partial<Record<Sitio, string>>>;
  preguntas: (n: TextosNegocio, sinContestar: number) => { q: string; a: string; notas: string[] }[];
  paso: Record<
    | 'escucha' | 'separa' | 'vistoBueno' | 'coloca' | 'guardado' | 'buscaCliente' | 'leeDecidido' | 'porQue' | 'vaAlDia'
    | 'leeAcordado' | 'miraPrecio' | 'teTocaLeer' | 'enviado' | 'cambiaTu' | 'buscaDonde' | 'comoEstaba' | 'cambiado'
    | 'publicado' | 'miraWeb' | 'haContestado' | 'junta' | 'quienLoSabe' | 'loApunta' | 'yaSabe' | 'sigueSinSaber',
    string
  >;
  fila: Record<
    'cliente' | 'acuerdo' | 'motivo' | 'pendiente' | 'web' | 'contestadas' | 'sinContestar' | 'preguntan' | 'loSabe' | 'unCliente' | 'laIA',
    string
  >;
  boton: Record<
    'guarda' | 'queAcordamos' | 'repite' | 'porQue' | 'leido' | 'corrige' | 'siCambia' | 'revisado' | 'deja' | 'queMas' | 'nadie' | 'grande' | 'volver',
    string
  >;
  sinApuntar: string;
  hablado: (dia: string) => string;
  faltaDato: (pregunta: string) => string;
  baja: (cifra: string) => string;
  sube: (cifra: string) => string;
  enLosTres: (cifra: string) => string;
  preguntasMes: (n: number) => string;
  mismas: (n: number) => string;
  loSabe: (quien: string) => string;
  seEncarga: (quien: string) => string;
  avisaA: (quien: string) => string;
  pausa: (sitio: string) => string;
  conecta: (n: number) => string;
  ikea: { titulo: string; texto: string; enlace: string; aria: string; pie: string };
  tuya: {
    titulo: string;
    ejemplo: (en: string) => string;
    equipo: { rotulo: string; texto: string };
    ayudas: {
      rotulo: string; botones: [string, string]; leyendo: string; pendiente: string; formato: string; propuesta: (para: string) => string; texto: string;
    };
    permisos: {
      rotulo: string;
      /** nombre, como se dice en la frase, y si sale encendido */
      lista: [string, string, boolean][];
      grupo: string; quien: [string, string]; inicio: string; si: (l: string) => string; no: (l: string) => string; todos: string; soloYo: string; texto: string;
    };
    tess: { antes: string; enlace: string };
  };
  negocios: Record<IdNegocio, TextosNegocio>;
}

interface Cuentas {
  id: IdNegocio;
  /** precio de salida, salto, minimo y maximo */
  precio: [number, number, number, number];
  /** La cifra de cada linea del documento; null, si la linea es solo texto */
  lineas: (p: number) => (number | null)[];
  /** De que ficha sale cada linea */
  fuentes: (Sitio | null)[];
  /** preguntas del mes, contestadas y sin contestar */
  mes: [number, number, number];
}

export const NEGOCIOS: Cuentas[] = [
  { id: 'instalaciones', precio: [890, 20, 790, 1090], lineas: (p) => [3 * p, 180, null, 3 * p + 180], fuentes: ['precios', null, 'decisiones', null], mes: [61, 50, 11] },
  { id: 'reformas', precio: [5800, 100, 5000, 6800], lineas: (p) => [p, 7900, null, p + 7900], fuentes: ['precios', null, 'decisiones', null], mes: [46, 37, 9] },
  { id: 'taller', precio: [95, 5, 70, 130], lineas: (p) => [p, 166, null, p + 166], fuentes: ['precios', null, 'decisiones', null], mes: [58, 47, 11] },
  { id: 'inmobiliaria', precio: [215000, 5000, 190000, 230000], lineas: (p) => [null, null, null, p], fuentes: [null, null, 'decisiones', 'precios'], mes: [73, 61, 12] },
  { id: 'gestoria', precio: [60, 5, 45, 90], lineas: (p) => [p, 30, null, p + 30], fuentes: ['precios', null, 'decisiones', null], mes: [64, 56, 8] },
  { id: 'peluqueria', precio: [48, 2, 38, 60], lineas: (p) => [p, 22, null, p + 22], fuentes: ['precios', null, 'decisiones', null], mes: [52, 43, 9] },
];
