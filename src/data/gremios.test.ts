import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { leerEnlace } from '../lib/demo/enlace';
import { SECTORES } from './demo';
import { dictionaries } from '../i18n/dictionaries';
import { generateStaticParams } from '../app/[lng]/[familia]/[slug]/page';
import { alternativasGremio } from '../app/[lng]/[familia]/[slug]/PaginaGremio';
import { FAMILIA_GREMIOS, GREMIOS, demoDeGremio, precioExplicado, gremioPorSlug, gremiosDeServicio, rutaGremio } from './gremios';
import { SERVICIOS } from './servicios';
import { TRABAJOS } from './trabajos';

// Fase 2 del plan de paginas (ADR-126, W2 y W4): peluqueria y estetica (es, ca, en) e instaladores (es, ca).
const LNGS = ['es', 'ca', 'en'] as const;
const rutas = generateStaticParams().map((p) => `/${p.lng}/${p.familia}/${p.slug}`);

describe('paginas de gremio', () => {
  test('los dos de la fase 2, con los idiomas de W4', () => {
    const idiomas = Object.fromEntries(GREMIOS.map((g) => [g.id, g.idiomas]));
    expect(idiomas.peluqueria).toEqual(['es', 'ca', 'en']);
    expect(idiomas.instaladores).toEqual(['es', 'ca']);
    // Fase 3 (16/12): reformas, sin ingles.
    expect(idiomas.reformas).toEqual(['es', 'ca']);
    expect(idiomas.talleres).toEqual(['es', 'ca']);
  });

  test('datos completos en cada idioma declarado, y ninguno en los que no', () => {
    for (const g of GREMIOS) {
      expect(Object.keys(g.textos).sort()).toEqual([...g.idiomas].sort());
      expect(Object.keys(g.slug).sort()).toEqual([...g.idiomas].sort());
      for (const lng of g.idiomas) {
        const tx = g.textos[lng]!;
        expect(g.slug[lng]).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(tx.nombre.length).toBeGreaterThan(3);
        expect(tx.titulo.length).toBeGreaterThan(30);
        expect(tx.entradilla.length).toBeGreaterThan(60);
        expect(tx.descripcion.length).toBeGreaterThan(80);
        expect(tx.descripcion.length).toBeLessThanOrEqual(158);
        expect(tx.ejemplo.sin.length).toBeGreaterThan(120);
        expect(tx.ejemplo.con.length).toBeGreaterThan(120);
        expect(tx.ejemplo.etiquetaCon.length).toBeGreaterThan(5);
        expect(tx.enlaces).toHaveLength(g.servicios.length);
        expect(tx.preguntas.length).toBeGreaterThanOrEqual(2);
        for (const p of tx.preguntas) {
          expect(p.q.endsWith('?')).toBe(true);
          expect(p.a.length).toBeGreaterThan(50);
        }
        expect(tx.cierre.length).toBeGreaterThan(20);
        for (const q of g.faqs) expect(dictionaries[lng].faq[q].a.length).toBeGreaterThan(20);
      }
    }
  });

  test('contenido propio: ningun texto se repite entre gremios', () => {
    for (const lng of LNGS) {
      const piezas = GREMIOS.flatMap((g) => {
        const tx = g.textos[lng];
        return tx ? [tx.titulo, tx.entradilla, tx.ejemplo.sin, tx.ejemplo.con, ...tx.preguntas.map((p) => p.q), tx.cierre] : [];
      });
      expect(new Set(piezas).size).toBe(piezas.length);
    }
  });

  test('cada gremio enlaza a dos servicios o mas, y cada uno de esos servicios le enlaza a el', () => {
    for (const g of GREMIOS) {
      expect(g.servicios.length).toBeGreaterThanOrEqual(2);
      for (const id of g.servicios) {
        expect(SERVICIOS.some((s) => s.id === id)).toBe(true);
        for (const lng of g.idiomas) expect(gremiosDeServicio(id, lng)).toContain(g);
      }
      if (g.trabajo) expect(TRABAJOS.some((t) => t.id === g.trabajo)).toBe(true);
    }
  });

  test('`hreflang` solo con sus idiomas, y todas a una ruta que se genera', () => {
    for (const g of GREMIOS) {
      const alt = alternativasGremio(g);
      expect(Object.keys(alt).sort()).toEqual([...g.idiomas].sort());
      for (const url of Object.values(alt)) expect(rutas).toContain(url.replace('https://www.teselarsoftware.com', ''));
    }
  });

  test('un gremio sin ingles no tiene pagina en ingles: /en/sectors/instaladores da 404', () => {
    const inst = GREMIOS.find((g) => g.id === 'instaladores')!;
    expect(rutaGremio(inst, 'en')).toBeUndefined();
    expect(rutas.some((r) => r.startsWith('/en/sectors/inst'))).toBe(false);
    expect(gremioPorSlug('en', FAMILIA_GREMIOS.en, 'instaladores')).toBeUndefined();
    expect(gremioPorSlug('en', FAMILIA_GREMIOS.en, inst.slug.es!)).toBeUndefined();
    // Ni el servicio le manda alli.
    expect(gremiosDeServicio('gestion', 'en')).not.toContain(inst);
  });

  test('las direcciones no chocan con las de servicio y se resuelven a su gremio', () => {
    expect(new Set(rutas).size).toBe(rutas.length);
    for (const g of GREMIOS)
      for (const lng of g.idiomas) expect(gremioPorSlug(lng, FAMILIA_GREMIOS[lng], g.slug[lng]!)).toBe(g);
  });
});

test('sin un segundo FAQPage: el layout ya pone uno en todas las paginas y Google no admite dos', () => {
  const fuente = readFileSync(new URL('../app/[lng]/[familia]/[slug]/PaginaGremio.tsx', import.meta.url), 'utf8');
  expect(fuente).not.toContain("'@type': 'FAQPage'");
});

test('el precio explicado sale del catalogo: las mismas cifras que el diccionario (Ruben, 15/12)', () => {
  for (const lng of ['es', 'ca', 'en'] as const) {
    const s9 = dictionaries[lng].services.s9;
    expect(precioExplicado('citas', lng)).toContain(s9.planes_corto);
    const s8 = dictionaries[lng].services.s8 as Record<string, string>;
    for (const cifra of s8.paso.match(/\d[\d.,]*€/g)!) expect(precioExplicado('gestion', lng)).toContain(cifra);
    expect(s8.f9).toContain('60€/m');
  }
});

test('el enlace a la web de instaladores no promete que el aviso entre solo en el programa (Ruben, 15/12)', () => {
  const inst = GREMIOS.find((g) => g.id === 'instaladores')!;
  expect(inst.textos.es!.enlaces[2]).toBe('Página web con un formulario para pedir avisos');
  expect(JSON.stringify(inst.textos)).not.toMatch(/para que tus clientes pidan|perquè els teus clients demanin/);
});

test('instaladores: un solo mantenimiento y la conexion de la web incluida si tiene el programa (ADR-121; Ruben, 16/12)', () => {
  expect(precioExplicado('gestion', 'es')).toContain('uno solo de 60€/mes para todo');
  expect(precioExplicado('gestion', 'es')).toContain('técnicos y avisos');
  const inst = GREMIOS.find((g) => g.id === 'instaladores')!;
  for (const lng of inst.idiomas) expect(inst.textos[lng]!.precios?.['web-esencial']).toMatch(/^990€ \+ IVA\. /);
  expect(GREMIOS.find((g) => g.id === 'peluqueria')!.textos.es!.precios).toBeUndefined();
});

test('instaladores: la factura sale del parte con la pieza de facturacion, no con la de tecnicos sola (Ruben, 16/12)', () => {
  const inst = GREMIOS.find((g) => g.id === 'instaladores')!;
  expect(inst.textos.es!.ejemplo.con).toContain('con la pieza de facturación');
  expect(inst.textos.ca!.ejemplo.con).toContain('amb la peça de facturació');
});

test('la demo propia de un gremio: su captura existe, entra con su sector y no cuenta como enlace de Ruben (16/12)', () => {
  const conDemo = GREMIOS.filter((g) => g.demo);
  expect(conDemo.map((g) => g.id)).toEqual(['reformas', 'talleres']);
  for (const g of conDemo) {
    expect(SECTORES).toContain(g.demo!.sector);
    expect(g.trabajo).toBe('demo');
    for (const lng of g.idiomas) {
      const d = demoDeGremio(g, lng)!;
      expect(existsSync(new URL(`../../public${d.imagen}`, import.meta.url))).toBe(true);
      const e = leerEnlace(d.href.slice(d.href.indexOf('?')));
      expect(e.sector).toBe(g.demo!.sector);
      expect(e.partes.sort()).toEqual([...g.demo!.lleva].sort());
      expect(e.gremio).toBe(true);
      expect(d.alt.length).toBeGreaterThan(40);
    }
  }
  expect(demoDeGremio(GREMIOS.find((g) => g.id === 'instaladores')!, 'es')).toBeUndefined();
});

test('reformas no se presenta como la pagina de instaladores (ensayo del 16/12: la B)', () => {
  const ref = GREMIOS.find((g) => g.id === 'reformas')!;
  for (const lng of ref.idiomas) expect(ref.textos[lng]!.entradilla).not.toMatch(/instal/i);
});

test('reformas: el presupuesto y su aviso, una sola automatizacion al precio del catalogo (Ruben, 16/12)', () => {
  const ref = GREMIOS.find((g) => g.id === 'reformas')!;
  for (const lng of ref.idiomas) {
    const precio = ref.textos[lng]!.precios!.automatizaciones;
    expect(precio).toMatch(/^690€ \+ IVA, /);
    expect(dictionaries[lng].services.s2.price).toMatch(/^690€/);
    // Ni la segunda automatizacion ni su descuento: ya no hay dos.
    expect(precio).not.toMatch(/1\.276|15 %/);
  }
  // El aviso le llega al reformista, no al cliente (la duda de Ruben), y lo contestado lo marca el en la hoja.
  expect(ref.textos.es!.preguntas[0].a).toMatch(/^No\. Te llega a ti/);
  expect(ref.textos.es!.preguntas[0].a).toContain('lo marcas en la hoja');
  expect(ref.textos.ca!.preguntas[0].a).toContain('ho marques al full');
});

test('reformas: las piezas de la gestion con el nombre del catalogo y lo que son en una obra; las mismas cifras (Ruben, 16/12: la C)', () => {
  const ref = GREMIOS.find((g) => g.id === 'reformas')!;
  for (const lng of ref.idiomas) {
    const propio = ref.textos[lng]!.precios!.gestion;
    const comun = precioExplicado('gestion', lng)!;
    // Lo que va despues de las piezas (cifras y mantenimiento), igual que la frase comun.
    expect(propio.slice(propio.indexOf('5.900€'))).toBe(comun.slice(comun.indexOf('5.900€')));
    for (const nombre of lng === 'es' ? ['clientes y contratos', 'técnicos y avisos', 'facturación y stock'] : ['clients i contractes', 'tècnics i avisos', 'facturació i estoc'])
      expect(propio).toContain(nombre);
  }
});

test('reformas: el PDF de ejemplo existe, dice en cada idioma que es inventado y no lleva rastro de con que se hizo (Ruben, 16/12: la B)', async () => {
  const { PDFDocument } = await import('pdf-lib');
  const ref = GREMIOS.find((g) => g.id === 'reformas')!;
  for (const lng of ref.idiomas) {
    const pdf = ref.textos[lng]!.pdfEjemplo!;
    const bytes = readFileSync(new URL(`../../public${pdf.href}`, import.meta.url));
    const doc = await PDFDocument.load(bytes, { updateMetadata: false });
    expect(doc.getSubject()).toMatch(lng === 'es' ? /^EJEMPLO · .*inventados$/ : /^EXEMPLE · .*inventats$/);
    expect(doc.getProducer()).toBe('Teselar Software');
    expect(doc.getCreator()).toBe('Teselar Software');
    expect(new TextDecoder('latin1').decode(bytes)).not.toMatch(/HeadlessChrome|Skia|Claude/);
  }
});

test('talleres: el aviso de revision le llega al dueno, como en la demo y en lo unico decidido (Instalaciones AG); y el mantenimiento como en reformas (Ruben, 16/12)', () => {
  const tal = GREMIOS.find((g) => g.id === 'talleres')!;
  const ref = GREMIOS.find((g) => g.id === 'reformas')!;
  expect(tal.textos.es!.preguntas[1].a).toMatch(/^No, te llega a ti/);
  for (const lng of tal.idiomas) {
    const t = tal.textos[lng]!.precios!.automatizaciones;
    const r = ref.textos[lng]!.precios!.automatizaciones;
    // Lo que va despues del precio (mantenimiento), la misma frase en los dos gremios.
    expect(t.slice(t.indexOf('3 '))).toBe(r.slice(r.indexOf('3 ')));
    expect(tal.textos[lng]!.precios!.gestion.slice(tal.textos[lng]!.precios!.gestion.indexOf('5.900€'))).toBe(precioExplicado('gestion', lng)!.slice(precioExplicado('gestion', lng)!.indexOf('5.900€')));
  }
});

test('talleres: la pieza mas un formulario, con el 15 % del proyecto combinado bien calculado, y la base de datos del catalogo (Ruben, 16/12)', () => {
  const tal = GREMIOS.find((g) => g.id === 'talleres')!;
  const piezas = tal.textos.es!.preguntas.find((p) => p.q.includes('tres piezas'))!.a;
  expect((690 * 0.85).toFixed(2).replace('.', ',')).toBe('586,50');
  // Sin total ni desglose: una cifra y el 15 % dicho (ensayo, pasada 3: «tengo que pararme a hacer cuentas»).
  expect(piezas).toContain('690 €, con un 15 % menos por ir con la pieza');
  expect(piezas).not.toContain('6.486,50');
  const cuota = tal.textos.es!.preguntas.find((p) => p.q.includes('cuota'))!.a;
  expect(dictionaries.es.services.s8.f4).toContain('22€/mes');
  expect(cuota).toContain('22 € al mes');
  expect(cuota).toContain('igual te basta');
});

test('inmobiliarias: los portales con su condicion, cuatro idiomas a elegir y en catalan «la web» en femenino (Ruben, 16/12)', () => {
  const inm = GREMIOS.find((g) => g.id === 'inmobiliarias')!;
  expect(inm.idiomas).toEqual(['es', 'ca', 'en']);
  const es = inm.textos.es!;
  // Nunca los portales sin su condicion: con Witei, Idealista ya no se conecta para agencias nuevas (ayuda oficial, 14/07/2026).
  expect(es.preguntas[0].a).toMatch(/^Si tu programa ya publica en un portal, sigue igual/);
  expect(es.preguntas[0].a).toContain('te lo digo antes de empezar');
  expect(es.entradilla).toContain('si tu programa ya publica en los portales');
  expect(es.precios!['web-inmobiliaria']).toContain('cuatro idiomas más a tu elección');
  expect(JSON.stringify(inm.textos)).not.toMatch(/revisad[ao]|3 idiomas/);
  for (const g of GREMIOS) {
    const ca = JSON.stringify(g.textos.ca ?? {});
    expect(ca).not.toMatch(/\b(el|un|al|del) (teu )?web\b/);
    // Y lo que concuerda con ella, en femenino (16/12: «s’alimenta sol» se habia colado).
    expect(ca).not.toMatch(/web[^.]{0,40}s’alimenta sol\b/);
  }
});

test('la duda que mas pesa, la primera, y la cobertura en reformas solo para la ficha de obra (Ruben, 25/12, tras el ensayo)', () => {
  const de = (id: string, l: 'es' | 'ca') => GREMIOS.find((x) => x.id === id)!.textos[l]!.preguntas;
  expect(de('clinicas', 'es')[0].q).toContain('datos de salud');
  expect(de('clinicas', 'ca')[0].q).toContain('dades de salut');
  expect(de('gestorias', 'es')[0].q).toContain('programa de contabilidad');
  expect(de('gestorias', 'ca')[0].q).toContain('programa de comptabilitat');
  expect(de('reformas', 'es').find((p) => p.q.includes('cobertura'))!.a).toContain('El presupuesto sí necesita conexión');
  expect(de('reformas', 'ca').some((p) => p.q.includes('cobertura'))).toBe(true);
});

test('gestorias: los recordatorios le llegan al cliente desde el correo de la gestoria, solo con permiso para enviar, y los datos segun quien de de alta a los clientes (Ruben, 17/12)', () => {
  const g = GREMIOS.find((x) => x.id === 'gestorias')!;
  const es = g.textos.es!;
  expect(g.idiomas).toEqual(['es', 'ca']);
  expect(es.titulo).toMatch(/^Quedan dos días para presentar el trimestre/);
  const p = (q: string) => es.preguntas.find((x) => x.q.includes(q))!.a;
  expect(p('desde mi correo')).toContain('con permiso solo para enviar, no para leer tu correo');
  expect(p('datos')).toContain('Si das de alta a tus clientes tú, yo no trato ningún dato suyo');
  expect(p('datos')).toContain('encargado del tratamiento');
  expect(p('programa de contabilidad')).toContain('eso ya va a medida');
  expect(es.precios!.automatizaciones).toMatch(/^690€ \+ IVA/);
});

test('clinicas: trabajar solo y la hora vacia, el alta, las normas y los datos de salud, sin prometer lista de espera ni cobro (Ruben, 18/12)', () => {
  const g = GREMIOS.find((x) => x.id === 'clinicas')!;
  expect(g.idiomas).toEqual(['es', 'ca']);
  expect(g.servicios).toEqual(['citas', 'web-esencial']);
  expect(g.trabajo).toBe('reservas');
  const es = g.textos.es!;
  expect(es.titulo).toMatch(/^Estás con un paciente en la camilla/);
  expect(es.ejemplo.con).toContain('si te ha dejado su correo');
  const p = (q: string) => es.preguntas.find((x) => x.q.includes(q))!.a;
  expect(p('ya está bien')).toContain('Le das el alta en su ficha');
  expect(p('avisen con tiempo')).toContain('Cobrar la sesión perdida no lo hace el programa');
  expect(p('datos de salud')).toContain('no hay ningún campo donde escribir');
  expect(p('datos de salud')).toContain('en la Unión Europea, bajo sus normas');
  expect(p('datos de salud')).not.toContain('Frankfurt');
  expect(p('datos de salud')).toContain('lo que hago queda a mi nombre');
  expect(es.entradilla).not.toContain('para otro');
  expect(p('vendo bonos')).toContain('como el francés, se puede añadir');
  expect(p('Excel')).toContain('la pasamos al programa al empezar');
  expect(p('datos de salud')).toContain('Google Calendar de la clínica');
  expect(p('no mira el correo')).toContain('con la versión con WhatsApp, le llega por WhatsApp');
  expect(p('vendo bonos')).toContain('Se apuntan, no se cobran');
  expect(p('ya está bien')).not.toContain('es lo normal');
  for (const t of [g.textos.es!, g.textos.ca!]) {
    expect(JSON.stringify(t)).not.toMatch(/lista de espera|llista d’espera|se llena sol|s’omple sol|cobra(mos)? la (sesión|cita)|FisioVAM/i);
    expect(t.descripcion.length).toBeLessThanOrEqual(158);
  }
});
