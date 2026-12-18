// Genera el presupuesto de ejemplo de la página de reformas en public/pdfs/ (Rubén, 16/12/2026: la B, tras el ensayo de la
// fase 3: «quiero ver un PDF de ejemplo de verdad, para ver si queda profesional»). Es lo que saldría de la automatización
// del presupuesto: el presupuesto del reformista, con su logo y sus datos, no un documento de Teselar.
//
// Todo es inventado y lo dice en cada página (ADR-025): la empresa, el cliente, la dirección y los precios. Enseña lo que
// promete la página: capítulos, una partida escrita a mano, un material que aún elige el cliente con precio orientativo,
// el IVA elegido (10 %, con su norma), las condiciones de pago por fases, la validez y la versión tras un cambio.
// En el texto y en los metadatos no hay rastro de con qué se hizo (CLAUDE.md de TESELAR).
//
//   bun scripts/pdf-presupuesto-ejemplo.ts                  # es y ca, a public/pdfs/
//   SALIDA=/tmp/x bun scripts/pdf-presupuesto-ejemplo.ts es # uno, a otra carpeta
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');

type Lng = 'es' | 'ca';
interface Partida { texto: string; cant: number; ud: string; precio: number; mano?: boolean; orientativo?: boolean }
interface Capitulo { titulo: string; partidas: Partida[] }

const CAPITULOS: Record<Lng, Capitulo[]> = {
  es: [
    { titulo: 'Demolición y retirada', partidas: [
      { texto: 'Retirada de bañera y del alicatado existente', cant: 1, ud: 'ud', precio: 420 },
      { texto: 'Contenedor y retirada de escombros a vertedero autorizado', cant: 1, ud: 'ud', precio: 180 },
      { texto: 'Reparación de tabique con humedad aparecida al demoler', cant: 1, ud: 'ud', precio: 260, mano: true },
    ] },
    { titulo: 'Fontanería', partidas: [
      { texto: 'Tomas de agua y desagüe para plato de ducha', cant: 1, ud: 'ud', precio: 380 },
      { texto: 'Plato de ducha a elegir por el cliente (precio orientativo)', cant: 1, ud: 'ud', precio: 350, mano: true, orientativo: true },
    ] },
    { titulo: 'Alicatado y solado', partidas: [
      { texto: 'Alicatado de paredes, material incluido', cant: 24, ud: 'm²', precio: 38 },
      { texto: 'Solado de suelo, material incluido', cant: 5, ud: 'm²', precio: 42 },
    ] },
  ],
  ca: [
    { titulo: 'Enderroc i retirada', partidas: [
      { texto: 'Retirada de la banyera i de l’enrajolat existent', cant: 1, ud: 'u', precio: 420 },
      { texto: 'Contenidor i retirada de runa a abocador autoritzat', cant: 1, ud: 'u', precio: 180 },
      { texto: 'Reparació d’envà amb humitat apareguda en enderrocar', cant: 1, ud: 'u', precio: 260, mano: true },
    ] },
    { titulo: 'Lampisteria', partidas: [
      { texto: 'Preses d’aigua i desguàs per a plat de dutxa', cant: 1, ud: 'u', precio: 380 },
      { texto: 'Plat de dutxa a triar pel client (preu orientatiu)', cant: 1, ud: 'u', precio: 350, mano: true, orientativo: true },
    ] },
    { titulo: 'Enrajolat i paviment', partidas: [
      { texto: 'Enrajolat de parets, material inclòs', cant: 24, ud: 'm²', precio: 38 },
      { texto: 'Paviment de terra, material inclòs', cant: 5, ud: 'm²', precio: 42 },
    ] },
  ],
};

// 2.712,00 €: con punto de miles también en cuatro cifras (es-ES y ca-ES no lo ponen por debajo de 10.000).
export const euros = (n: number) => {
  const [ent, dec] = n.toFixed(2).split('.');
  return `${ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec} €`;
};

const T = {
  es: {
    banda: 'EJEMPLO · La empresa, el cliente y los precios son inventados',
    marca: 'EJEMPLO',
    logo: 'TU LOGO', empresa: 'Tu empresa de reformas', datos: ['NIF B00000000 · Calle Ejemplo, 1 · 17310 Lloret de Mar', '600 000 000 · presupuestos@tuempresa.example'],
    titulo: 'Presupuesto', num: 'N.º 2026-041', version: 'Versión 2 · cambio pedido por el cliente: plato de ducha en lugar de bañera',
    fecha: 'Fecha: 16/12/2026', validez: 'Válido 30 días',
    cliente: 'Cliente', clienteNombre: 'Cliente de ejemplo', obra: 'Reforma de baño · Calle Inventada, 5 · Lloret de Mar',
    cols: ['Partida', 'Cantidad', 'Precio', 'Importe'], mano: 'añadida a mano',
    base: 'Base imponible', iva: 'IVA 10 %', total: 'Total',
    notaIva: 'IVA del 10 %: obra de renovación en una vivienda particular, con los requisitos del art. 91.Uno.2.10.º de la Ley 37/1992 (vivienda acabada hace más de dos años y materiales que no superan el 40 % de la base).',
    condTitulo: 'Condiciones',
    cond: [
      'Pago por fases: 40 % al aceptar el presupuesto, 30 % a mitad de obra y 30 % al acabar.',
      'El plato de ducha va a precio orientativo: se ajusta al que elija el cliente, antes de empezar.',
      'Lo que aparezca al abrir y no se vea hoy se presupuesta aparte, antes de hacerlo.',
      'Plazo estimado: 8 días laborables desde el inicio.',
    ],
    firma: 'Conformidad del cliente (nombre, fecha y firma)',
    pie: 'Presupuesto de ejemplo, hecho por Teselar Software para enseñar cómo queda el que sale del formulario del móvil.',
    archivo: 'presupuesto-ejemplo-es.pdf', meta: 'Presupuesto de ejemplo · reforma de baño',
    num2: (n: number) => euros(n),
  },
  ca: {
    banda: 'EXEMPLE · L’empresa, el client i els preus són inventats',
    marca: 'EXEMPLE',
    logo: 'EL TEU LOGO', empresa: 'La teva empresa de reformes', datos: ['NIF B00000000 · Carrer Exemple, 1 · 17310 Lloret de Mar', '600 000 000 · pressupostos@latevaempresa.example'],
    titulo: 'Pressupost', num: 'Núm. 2026-041', version: 'Versió 2 · canvi demanat pel client: plat de dutxa en lloc de banyera',
    fecha: 'Data: 16/12/2026', validez: 'Vàlid 30 dies',
    cliente: 'Client', clienteNombre: 'Client d’exemple', obra: 'Reforma de bany · Carrer Inventat, 5 · Lloret de Mar',
    cols: ['Partida', 'Quantitat', 'Preu', 'Import'], mano: 'afegida a mà',
    base: 'Base imposable', iva: 'IVA 10 %', total: 'Total',
    notaIva: 'IVA del 10 %: obra de renovació en un habitatge particular, amb els requisits de l’art. 91.U.2.10è de la Llei 37/1992 (habitatge acabat fa més de dos anys i materials que no superen el 40 % de la base).',
    condTitulo: 'Condicions',
    cond: [
      'Pagament per fases: 40 % en acceptar el pressupost, 30 % a mitja obra i 30 % en acabar.',
      'El plat de dutxa va a preu orientatiu: s’ajusta al que triï el client, abans de començar.',
      'El que aparegui en obrir i avui no es vegi es pressuposta a part, abans de fer-ho.',
      'Termini estimat: 8 dies feiners des de l’inici.',
    ],
    firma: 'Conformitat del client (nom, data i signatura)',
    pie: 'Pressupost d’exemple, fet per Teselar Software per ensenyar com queda el que surt del formulari del mòbil.',
    archivo: 'presupuesto-ejemplo-ca.pdf', meta: 'Pressupost d’exemple · reforma de bany',
    num2: (n: number) => euros(n),
  },
};

const FUENTE = readFileSync(join(process.env.HOME!, '.local/share/fonts/InterVariable.ttf')).toString('base64');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function totales(lng: Lng) {
  const base = CAPITULOS[lng].flatMap((c) => c.partidas).reduce((a, p) => a + p.cant * p.precio, 0);
  const iva = Math.round(base * 10) / 100;
  return { base, iva, total: base + iva };
}

function html(lng: Lng) {
  const t = T[lng];
  const { base, iva, total } = totales(lng);
  const filas = CAPITULOS[lng].map((c, i) => `
    <tr class="cap"><td colspan="4">${i + 1}. ${esc(c.titulo)}</td></tr>
    ${c.partidas.map((p) => `<tr>
      <td>${esc(p.texto)}${p.mano ? ` <span class="mano">${t.mano}</span>` : ''}</td>
      <td class="n">${p.cant.toLocaleString(lng === 'es' ? 'es-ES' : 'ca-ES')} ${p.ud}</td>
      <td class="n">${t.num2(p.precio)}</td>
      <td class="n">${t.num2(p.cant * p.precio)}</td></tr>`).join('')}`).join('');
  return `<!doctype html><html lang="${lng}"><head><meta charset="utf-8"><style>
  @font-face { font-family: 'Inter'; src: url(data:font/ttf;base64,${FUENTE}) format('truetype'); font-weight: 100 900; }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Inter', sans-serif; color: #1d2329; font-size: 9.4pt; line-height: 1.42; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .hoja { position: relative; padding: 0 16mm 14mm; min-height: 297mm; }
  .banda { margin: 0 -16mm 9mm; background: #fff1c2; color: #5a4300; text-align: center; font-weight: 700; font-size: 8.5pt; letter-spacing: .04em; padding: 2.4mm 0; }
  .marca { position: fixed; top: 46%; left: 50%; transform: translate(-50%, -50%) rotate(-28deg); font-size: 110pt; font-weight: 800; color: rgba(200, 40, 40, .07); letter-spacing: .08em; pointer-events: none; }
  header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10mm; }
  .logo { width: 30mm; height: 16mm; border: 1.2px dashed #9aa6af; border-radius: 3mm; display: flex; align-items: center; justify-content: center; color: #6d7b86; font-weight: 700; font-size: 8pt; }
  .empresa { text-align: right; } .empresa b { font-size: 11.5pt; } .empresa div { color: #55626c; font-size: 8.4pt; }
  h1 { margin: 9mm 0 1mm; font-size: 20pt; letter-spacing: -.01em; }
  .meta { display: flex; justify-content: space-between; color: #55626c; font-size: 8.6pt; }
  .version { margin-top: 1.5mm; display: inline-block; background: #e8f1f6; color: #0d4a66; border-radius: 2mm; padding: .8mm 2.4mm; font-size: 8.3pt; font-weight: 600; }
  .cliente { margin: 6mm 0 5mm; padding: 3.5mm 4.5mm; background: #f4f6f8; border-radius: 2.5mm; }
  .cliente span { color: #55626c; font-size: 8pt; text-transform: uppercase; letter-spacing: .05em; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 8pt; color: #55626c; text-transform: uppercase; letter-spacing: .04em; border-bottom: 1.5px solid #1d2329; padding: 0 0 1.6mm; }
  th:not(:first-child), td.n { text-align: right; white-space: nowrap; }
  td { padding: 1.7mm 0; border-bottom: .6px solid #dde3e8; vertical-align: top; }
  td:not(:first-child) { padding-left: 4mm; }
  tr.cap td { padding-top: 3.6mm; font-weight: 700; border-bottom: none; }
  .mano { font-size: 7.4pt; color: #8a5a00; background: #fff4d6; border-radius: 1.5mm; padding: .2mm 1.6mm; white-space: nowrap; }
  .sumas { margin: 4mm 0 0 auto; width: 72mm; } .sumas div { display: flex; justify-content: space-between; padding: 1.2mm 0; }
  .sumas .tot { border-top: 1.5px solid #1d2329; margin-top: 1mm; padding-top: 2mm; font-weight: 800; font-size: 12pt; }
  .nota { margin-top: 4mm; color: #55626c; font-size: 8pt; }
  h2 { font-size: 10.5pt; margin: 6mm 0 1.5mm; } ul { margin: 0; padding-left: 4.5mm; } li { margin: .8mm 0; }
  .firma { margin-top: 10mm; width: 85mm; border-top: .8px solid #1d2329; padding-top: 1.5mm; color: #55626c; font-size: 8pt; }
  footer { position: absolute; left: 16mm; right: 16mm; bottom: 8mm; color: #7a8791; font-size: 7.6pt; border-top: .6px solid #dde3e8; padding-top: 2mm; }
  </style></head><body><div class="hoja">
  <div class="banda">${esc(t.banda)}</div><div class="marca">${t.marca}</div>
  <header><div class="logo">${t.logo}</div><div class="empresa"><b>${esc(t.empresa)}</b>${t.datos.map((d) => `<div>${esc(d)}</div>`).join('')}</div></header>
  <h1>${t.titulo}</h1>
  <div class="meta"><span>${t.num} · ${t.fecha}</span><span>${t.validez}</span></div>
  <div class="version">${esc(t.version)}</div>
  <div class="cliente"><span>${t.cliente}</span><br><b>${esc(t.clienteNombre)}</b> · ${esc(t.obra)}</div>
  <table><thead><tr>${t.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table>
  <div class="sumas"><div><span>${t.base}</span><span>${t.num2(base)}</span></div><div><span>${t.iva}</span><span>${t.num2(iva)}</span></div><div class="tot"><span>${t.total}</span><span>${t.num2(total)}</span></div></div>
  <p class="nota">${esc(t.notaIva)}</p>
  <h2>${t.condTitulo}</h2><ul>${t.cond.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
  <div class="firma">${t.firma}</div>
  <footer>${esc(t.pie)}</footer>
  </div></body></html>`;
}

if (import.meta.main) {
  const RAIZ = join(import.meta.dir, '..');
  const idiomas = (process.argv[2] ? [process.argv[2]] : ['es', 'ca']) as Lng[];
  const carpeta = process.env.SALIDA ?? join(RAIZ, 'public', 'pdfs');
  mkdirSync(carpeta, { recursive: true });
  const navegador = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new' });
  try {
    for (const lng of idiomas) {
      const pag = await navegador.newPage();
      await pag.setContent(html(lng), { waitUntil: 'load' });
      await pag.evaluate(() => document.fonts.ready);
      const pdf = await pag.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
      await pag.close();
      const doc = await PDFDocument.load(pdf);
      // Metadatos limpios: sin «HeadlessChrome» ni nada que diga cómo se hizo.
      doc.setTitle(T[lng].meta);
      doc.setAuthor('Teselar Software');
      doc.setCreator('Teselar Software');
      doc.setProducer('Teselar Software');
      doc.setSubject(T[lng].banda);
      doc.setLanguage(lng);
      doc.setKeywords([]);
      writeFileSync(join(carpeta, T[lng].archivo), await doc.save());
      console.log(join(carpeta, T[lng].archivo), doc.getPageCount(), 'página(s)');
    }
  } finally {
    await navegador.close();
  }
}
