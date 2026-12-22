import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { dictionaries } from '../i18n/dictionaries';
import { TEXTOS } from '../data/cuandoAlgoFalla';
import { SERVICIOS } from '../data/servicios';
import { TRABAJOS, TRABAJOS_DE_PAGINA } from '../data/trabajos';
import { GREMIOS } from '../data/gremios';
import { textoLlms } from '../data/llms';

// Palabras vetadas de la web publica (plan de paginas, fase 1; revision con `textos-teselar` del 15/12; ADR-123 y norma del
// 31/10). Lo que la revision quito no puede volver por descuido.
const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8');
const PORTADA = leer('../app/[lng]/page.tsx');
const PUBLICO = [JSON.stringify(dictionaries), JSON.stringify(TEXTOS), JSON.stringify(SERVICIOS), JSON.stringify([...TRABAJOS, ...TRABAJOS_DE_PAGINA]), JSON.stringify(GREMIOS), PORTADA, textoLlms()];

describe('palabras vetadas', () => {
  test('lo que quito la revision del 15/12', () => {
    const es_ca = JSON.stringify([dictionaries.es, dictionaries.ca]);
    expect(es_ca).not.toMatch(/agendar|ves rangos|veus rangs|alto impacto|alt impacte|optimizaci[oó] extrema|soluciones modulares|solucions modulars|recursos invisibles|filtros din[aá]micos|filtres din[aà]mics|administraci[oó] intuitiv|Freelancers|qu[eé] deseas/i);
    expect(JSON.stringify(dictionaries.en)).not.toMatch(/shows ranges|high-impact|extreme loading|modular solutions|dynamic filters|intuitive admin/i);
    expect(textoLlms()).not.toMatch(/pieza que encaja/i); // fuera de la portada (tramo 5) y de llms.txt (15/12)
    expect(PORTADA).not.toMatch(/All rights reserved|Semana de ajustes gratis|recursos invisibles|invisible resources/);
  });

  test('no dice que el codigo lo escribe una IA ni con que herramienta trabaja Ruben (ADR-123, 31/10)', () => {
    for (const t of PUBLICO) {
      expect(t).not.toMatch(/Claude Code|Anthropic|Copilot Workspace|(escrito|escribe|programad[oa]) (por|con) (una )?IA|written by (an )?AI/i);
      expect(t).not.toMatch(/\bCursor\b/); // con mayuscula: la clase CSS `cursor-pointer` no cuenta
    }
  });

  test('la objecion real, contestada en la portada y en las preguntas (Ruben, 15/12)', () => {
    expect(dictionaries.es.values.subtitle).toContain('ya funciona');
    expect(dictionaries.es.faq.q20.q).toContain('ya funciona');
    expect(PORTADA).toContain('t.faq.q20');
    expect(PORTADA).not.toContain('t.concept.text1');
  });
});

describe('idiomas y precio del asistente (Ruben, 15/12)', () => {
  const CHAT = leer('../components/ChatWidget.tsx');
  const TESS = leer('../app/api/chat/route.ts');
  test('TesS no dice que un asistente cuesta 1.600 €: es 990 € + 49 €/mes', () => {
    expect(CHAT + TESS).not.toMatch(/1\.600|1,600/);
    expect(CHAT).toContain('990€ + 49€/mes');
  });

  test('castellano y catalan, juntos e incluidos, en las cuatro webs (doc 40 de la boveda)', () => {
    const s = dictionaries.es.services;
    for (const f of [s.s3.f4, s.s6.f6, s.s5.f6, s.s7.f4]) expect(f).toMatch(/^Castellano(,| y) catalán/);
    // 18/12 (Ruben): la etiqueta no cuenta castellano y catalan como dos (era «3 idiomas»).
    expect(s.s5.price).toContain('castellano, catalán y 1 idioma más');
    // 17/12 (ADR-121): la Inmobiliaria, castellano y catalan y cuatro idiomas mas a elegir.
    expect(s.s7.price).toContain('4 idiomas más');
    expect(JSON.stringify(dictionaries)).not.toMatch(/1 idioma incluido|1 idioma inclòs|1 language included/);
  });
});

// Catalogo al dia con lo decidido el 16-17/12 (ADR-121, addendas de talleres e inmobiliarias; ADR-126, fase 3).
describe('catalogo de la fase 3 (Ruben, 16-17/12)', () => {
  const TESS = leer('../app/api/chat/route.ts');
  const LLMS = textoLlms();
  const LNG = ['es', 'ca', 'en'] as const;

  test('la traduccion no se dice «revisada»: Ruben no revisa idiomas; va comprobada con un segundo traductor automatico', () => {
    for (const t of [JSON.stringify(dictionaries), TESS, LLMS]) {
      expect(t).not.toMatch(/traducci[oó]n? (con|amb) IA revisad|IA revisada|reviewed AI translation|\(revisada, incluida/i);
    }
    expect(dictionaries.es.faq.q5.a).toContain('comprobada con un segundo traductor automático');
    expect(TESS).toContain('comprobada con un segundo traductor automático');
  });

  test('la Inmobiliaria: cuatro idiomas a elegir, su panel si no tiene programa y los portales con su condicion', () => {
    for (const lng of LNG) {
      const s7 = dictionaries[lng].services.s7;
      expect(s7.price).toMatch(/4 (idiomas|idiomes|more languages)/);
      expect(s7.f3).toMatch(/panel|panell/);
      expect(JSON.stringify(dictionaries[lng].faq.q3)).not.toMatch(/3 idiomas|3 idiomes|3 languages|pagar dos veces|pagar dues vegades|paying twice/);
    }
    for (const t of [TESS, LLMS]) {
      expect(t).toMatch(/portal por portal/);
      expect(t).toContain('cuatro idiomas más');
      expect(t).toContain('Hostinger');
      expect(t).not.toContain('Sin programa de gestión, la Web Completa');
    }
  });

  test('una pieza y un formulario en vez de la de tecnicos, la conexion incluida y un solo mantenimiento', () => {
    for (const lng of LNG) {
      const sv = dictionaries[lng].services;
      expect(sv.s8.f2).toContain('690€');
      expect(sv.s8.f2).toMatch(/15 ?%/);
      expect(sv.s8.f9).toMatch(/un solo Plan Básico|un sol Pla Bàsic|a single 60€\/month Basic Plan/);
      expect(sv.s3.f3).toMatch(/sin coste|sense cost|at no cost/);
    }
    expect(TESS).toContain('UNO SOLO por cliente');
  });

  test('repaso con Ruben del 17-18/12: traduccion con IA, idiomas sin contar dos veces, el traductor y los dos sitios', () => {
    expect(dictionaries.es.faq.q5.a).toContain('La traducción con IA va incluida');
    for (const t of [JSON.stringify(dictionaries), TESS, LLMS]) {
      expect(t).not.toMatch(/traducci[oó]n? autom[aà]tica,? (va incluida|hi va inclosa|comprobada|comprovada)|Automatic translation is included|\(automatic translation, checked/);
    }
    for (const lng of LNG) {
      const sv = dictionaries[lng].services;
      expect(sv.s5.price).not.toMatch(/3 (idiomas|idiomes|languages)/);
      expect(sv.s7.f8).toMatch(/dos sitios|dos llocs|both places/);
      expect(dictionaries[lng].pricing.not_included.desc).toMatch(/cuota gratuita|quota gratuïta|free quota/);
    }
    expect(TESS).not.toContain('3 idiomas incluidos');
    expect(TESS).toContain('NO saques tú el 15%');
  });

  test('catalan de la fase 3 con el corrector de Softcatala y la traduccion «con IA» en la pagina de inmobiliarias (Ruben, 18/12)', () => {
    const G = leer('../data/gremios.ts') + JSON.stringify(dictionaries.ca);
    for (const v of ['se t’oblidi cap', 'Si als tres dies', 'l’hi fa un altre taller', 'me’n porto comissió', 'propera revisió', 'carrega ràpid']) {
      expect(G).not.toContain(v);
    }
    expect(G).not.toMatch(/La traducción es automática|La traducció és automàtica|Translation is automatic/);
  });
});
