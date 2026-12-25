import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { dictionaries } from '../i18n/dictionaries';
import { textoLlms } from '../data/llms';

// Arreglos de la portada tras el ensayo con clientes simulados (24/10, doc 32 de la boveda).
const LNGS = ['es', 'ca', 'en'] as const;
const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8');
const TESS = leer('../app/api/chat/route.ts');
const LLMS = textoLlms(); // generado desde la fase 1, tramo 6 (antes, public/llms.txt)
const PORTADA = leer('../app/[lng]/page.tsx');
const LAYOUT = leer('../app/[lng]/layout.tsx');

describe('pago', () => {
  // Ley 11/2021: tope de 1.000 € en efectivo si una parte es profesional, y cuenta la operacion entera.
  test('sin efectivo en la web, TesS ni llms.txt', () => {
    const textos = [JSON.stringify(dictionaries), LLMS, TESS.replace(/nunca en efectivo/g, '')];
    for (const t of textos) expect(t).not.toMatch(/efectivo|efectiu|cash in hand/i);
  });
});

describe('primera persona', () => {
  test('sin plural ni «freelancers inestables»', () => {
    for (const lng of LNGS) expect(JSON.stringify(dictionaries[lng].values)).not.toMatch(/inestables|unstable|artesan|craftsm/i);
    expect(PORTADA).not.toMatch(/Desarrollamos|Desenvolupem|We hand-craft|Multiplicamos|vuestra web/);
  });
});

describe('el 09', () => {
  test('titulo sin siglas y sin «escritorio»', () => {
    for (const lng of LNGS) {
      const s8 = dictionaries[lng].services.s8;
      expect(s8.title).not.toMatch(/ERP|CRM|FSM/);
      expect(s8.f1).not.toMatch(/escritorio|escriptori|desktop/i);
    }
  });
});

describe('simulador', () => {
  // Con los valores de serie recomendaba el 09 a todo el mundo: la pieza se decide en el diagnostico.
  test('no recomienda ningun servicio', () => {
    for (const lng of LNGS) {
      const sim = dictionaries[lng].simulator as Record<string, string>;
      expect(Object.keys(sim).filter((k) => k.startsWith('opt_') || k.startsWith('rec_badge'))).toEqual([]);
      expect(sim.rec_texto.trim()).not.toBe('');
    }
    expect(PORTADA).not.toMatch(/simulator\.opt_s|suggestedService/);
  });
});

describe('datos', () => {
  test('la pregunta de los datos esta en la portada y en el FAQPage', () => {
    for (const lng of LNGS) expect(dictionaries[lng].faq.q14.a).toMatch(/Google Cloud/);
    // De las cinco que se ven (Ruben, 25/12, tras el ensayo)
    expect(PORTADA).toContain('t.faq.q1, t.faq.q20, t.faq.q14,');
    expect(LAYOUT).toContain("'q14'");
  });

  // ADR-033: la IA de citas va en la cuenta de Teselar. La demo no puede decir que todo va a nombre del cliente.
  test('la demo dice que la IA de citas va en la cuenta de Teselar', () => {
    for (const lng of LNGS) {
      const datos = dictionaries[lng].demo.faq.find((f) => 'id' in f && f.id === 'datos');
      expect(datos?.r).toMatch(/Google Cloud/);
      expect(datos?.r).not.toMatch(/^(Todo lo que se monte|Tot el que es munti|Everything we set up)/);
    }
  });
});

describe('«Pruébalo con tu empresa»', () => {
  test('dice que tarda 2 minutos y no pide registro', () => {
    for (const lng of LNGS) expect(dictionaries[lng].demo.portada_nota).toMatch(/2 /);
    expect(PORTADA.match(/t\.demo\.portada_nota/g)?.length).toBe(2);
  });
});

describe('catalogo', () => {
  test('sin lineas de tecnologia en las tarjetas', () => {
    expect(PORTADA).not.toContain('{service.tag}');
  });
});

// Segunda pasada (24/10): lo que la primera tanda de arreglos dejo torcido.
describe('mantenimiento', () => {
  test('el Plus no lleva «Recomendado» ni los feeds, que ya van en el Basico de la inmobiliaria', () => {
    expect(PORTADA).not.toMatch(/'Recomendado'|recomendado: true/);
    for (const lng of LNGS) {
      expect(dictionaries[lng].pricing.plus.f3).not.toMatch(/feed/);
      expect(dictionaries[lng].faq.q6.a).not.toMatch(/feeds? a portal|portal feed/);
    }
  });

  test('el Basico de las automatizaciones se paga: no dice «incluido»', () => {
    expect(JSON.stringify(dictionaries)).not.toMatch(/Básico incluido de forma obligatoria|Bàsic inclòs de manera obligatòria|include the Basic Plan as a requirement/);
  });
});

describe('WhatsApp Business', () => {
  // Cuatro lectores entendian que perdian su numero: el cambio conserva numero, chats y contactos.
  test('sin «migrar» ni «no migras de número»', () => {
    const textos = [JSON.stringify(dictionaries), LLMS, TESS];
    for (const t of textos) expect(t).not.toMatch(/migrar es gratis|migrar és gratis|migrating is free|no migras de número|no migres de número|not migrate your number|no migra de n[uú]mero/);
  });
});

// Tercera pasada (25/10).
describe('textos de la tercera pasada', () => {
  test('sin «costes ocultos», «dos por semana», superlativos ni «escribo el código»', () => {
    const todo = JSON.stringify(dictionaries) + TESS;
    expect(todo).not.toMatch(/costes ocultos|costos ocults|hidden costs|dos por semana|dues per setmana|two a week/);
    expect(todo).not.toMatch(/insuperable|unrivaled|Huyo de|Fujo de|I avoid heavy/);
    expect(todo).not.toMatch(/Yo escribo el código|Jo escric el codi|I write the code|escribe el c[oó]digo/);
  });

  test('la teselacion se explica y el 09 avisa de la auditoria', () => {
    for (const lng of LNGS) {
      expect(dictionaries[lng].concept.text1).toMatch(/baldosas|rajoles|tiles/);
      expect(dictionaries[lng].services.s8.paso).toMatch(/150 €/);
    }
    expect(PORTADA).toContain('t.services.s8.paso');
  });

  // ADR-120 (addenda del 11/11): Google Calendar en los dos sentidos desde el principio; Outlook, solo cuando un cliente lo pida.
  test('la agenda nombra Google Calendar y no promete Outlook', () => {
    for (const lng of LNGS) {
      expect(dictionaries[lng].services.s9.f2).toMatch(/Google Calendar/);
      expect(dictionaries[lng].services.s9.f2).not.toMatch(/Outlook/);
    }
  });

  // 52 semanas para el año y el mes = año / 12: con 4,33 el año daba 20.784 € frente a 1.040 h (52 semanas).
  test('el simulador cuenta con 52 semanas', () => {
    expect(PORTADA).not.toContain('4.33');
    expect(PORTADA).toContain('hourlyCost * 52');
  });
});

// Cuarta pasada (25/10).
describe('textos de la cuarta pasada', () => {
  test('sin frases de plantilla en «¿Por qué elegirme?», el mantenimiento ni el proceso', () => {
    const todo = JSON.stringify(dictionaries);
    expect(todo).not.toMatch(/éxito continuo|èxit continu|long-term success|Tranquilidad absoluta|Tranquil·litat absoluta|peace of mind/);
    expect(todo).not.toMatch(/objetivos locales|objectius locals|local goals|mejores prácticas de la industria|industry-leading|acceso privado|accés privat|private access/);
  });

  test('el Basico no habla solo de «tu web» ni del nombre antiguo del 09', () => {
    for (const lng of LNGS) expect(dictionaries[lng].pricing.basic.desc).not.toMatch(/Sistemas a Medida|Sistemes a Mida|Custom Systems|^(Tu web vigilada|La teva web vigilada|Your website watched)/);
  });

  // ADR-120: citas son dos versiones (sin y con WhatsApp), y el tope crece 250 por agenda desde la cuarta. D142 y D143 (23/12): la
  // cuota incluye hasta tres agendas; desde la cuarta, 8 € cada una. En ningun sitio puede volver «una agenda» o «cada agenda mas».
  test('citas dice sus dos versiones y la cuota su tope', () => {
    for (const lng of LNGS) {
      expect(dictionaries[lng].services.s9.planes).toMatch(/150€.*29€.*450€.*59€.*8€/);
      expect(dictionaries[lng].pricing.citas.tope).toMatch(/500.*250/);
    }
    expect(PORTADA).toContain('t.services.s9.planes');
    expect(PORTADA).toContain('t.pricing.citas.tope');
    for (const t of [TESS, LLMS]) expect(t).toMatch(/no se corta/);
  });

  test('la cuota de citas incluye hasta tres agendas, en todos los sitios (D142 y D143)', () => {
    const TRES = { es: /hasta tres agendas.*desde la cuarta/i, ca: /fins a tres agendes.*des de la quarta/i, en: /up to three calendars.*from the fourth/i };
    for (const lng of LNGS) {
      const d = dictionaries[lng];
      for (const t of [d.services.s9.planes, d.pricing.citas.desc, d.faq.q10.a]) expect(t).toMatch(TRES[lng]);
      expect(d.pricing.citas.tope).toMatch(/desde la cuarta|des de la quarta|from the fourth/);
    }
    for (const t of [TESS, LLMS]) expect(t).toMatch(/hasta\s+tres\s+agendas/i);
    const GREMIOS = readFileSync(new URL('../data/gremios.ts', import.meta.url), 'utf8');
    for (const t of [JSON.stringify(dictionaries), TESS, LLMS, GREMIOS])
      expect(t).not.toMatch(/cada agenda más|cada agenda més|extra calendar|con una agenda[^s]|incluye\s+una agenda|por agenda más/i);
  });

  test('los datos separan citas del 05 y nombran la agenda', () => {
    for (const lng of LNGS) {
      const datos = dictionaries[lng].demo.faq.find((f) => 'id' in f && f.id === 'datos')!.r;
      for (const t of [dictionaries[lng].faq.q14.a, datos]) {
        // Sin numeros del catalogo («(09)» no lo entendia nadie; Ruben, 25/12): las de citas, solo si falla; las demas, cada mes
        expect(t).not.toMatch(/\(09\)/);
        expect(t).toMatch(/asistente de citas solo|assistent de cites només|booking assistant’s conversations/);
        expect(t).toMatch(/las reviso cada mes|les reviso cada mes|every month/);
        expect(t).toMatch(/agenda|[Cc]alendar/);
      }
    }
    for (const t of [TESS, LLMS]) expect(t).toMatch(/su Google Calendar/);
  });

  test('el bloque de WhatsApp va despues de las tarjetas', () => {
    expect(PORTADA.indexOf('t.services.tres_ia.title')).toBeGreaterThan(PORTADA.indexOf('filteredServices.map'));
  });

  test('TesS y llms.txt ya no ofrecen «dos plazas por semana»', () => {
    for (const t of [TESS, LLMS]) expect(t).not.toMatch(/plazas\s+por\s+semana/i);
  });
});

// Quinta pasada (25/10).
describe('textos de la quinta pasada', () => {
  // ADR-094: lo hecho a medida es del cliente al pagarlo todo, con su codigo; citas es la excepcion.
  test('la respuesta de los datos dice de quien es lo hecho a medida', () => {
    for (const lng of LNGS) {
      const datos = dictionaries[lng].demo.faq.find((f) => 'id' in f && f.id === 'datos')!.r;
      for (const t of [dictionaries[lng].faq.q14.a, datos]) expect(t).toMatch(/código|codi|source code/);
    }
    expect(JSON.stringify(dictionaries) + LLMS + TESS).not.toMatch(/inmobiliaria y ERP\/CRM|immobiliària i ERP\/CRM|real estate and ERP\/CRM|inmobiliaria, ERP\/CRM|ERP\/CRM desktop/);
  });

  test('«¿y si un dia no estas?» tiene su pregunta, sin suplente', () => {
    for (const lng of LNGS) {
      expect(dictionaries[lng].faq.q15.a).toMatch(/Plus/);
      expect(dictionaries[lng].faq.q15.a).not.toMatch(/otro programador|un altre programador|another developer/);
      expect(dictionaries[lng].leads.post_services).not.toMatch(/reducido|reduït|limited number/);
    }
    expect(PORTADA).toContain('t.faq.q15');
    expect(LAYOUT).toContain("'q15'");
  });

  test('sin «obligatorio» en el Basico ni en el 02, ni «24-48h», ni jerga', () => {
    for (const lng of LNGS) {
      const d = dictionaries[lng];
      expect(d.pricing.basic.desc + d.services.s2.f8).not.toMatch(/obligatori|required/);
      expect(d.pricing.basic.f4).toMatch(/48/);
      expect(JSON.stringify(d)).not.toMatch(/24-48/);
      expect(d.services.categories.systems).not.toMatch(/ERP/);
      expect(d.services.s2.f2 + d.services.s2.f5).not.toMatch(/CRM|bidireccional|Two-way database/);
      expect(d.services.s8.paso).not.toMatch(/^(Entre la|Between)/);
    }
    for (const t of [TESS, LLMS]) expect(t).not.toMatch(/24-48/);
  });
});

// Sexta pasada (25/10). Addenda de ADR-041: solo Citas se para al dar de baja la cuota.
describe('textos de la sexta pasada', () => {
  test('solo Citas se para; el Basico del 02 y la cuota del 05 son recomendados', () => {
    for (const lng of LNGS) {
      const d = dictionaries[lng];
      const textos = [d.pricing.basic.desc, d.services.s2.f8, d.services.s4.f7, d.faq.q6.a, d.faq.q13.a].join(' ');
      expect(textos).not.toMatch(/obligatori|required|mandatory|se para\.|s’atura\.|the automation stops/);
      expect(d.faq.q13.a).toMatch(/producto de citas: se para|producte de cites: s’atura|booking product: it stops/);
    }
    for (const t of [TESS, LLMS]) expect(t).not.toMatch(/NO es opcional|cuota mensual del asistente,\s+obligatoria|se detienen si se cancela la cuota -/);
  });

  test('la excepcion de citas dice por que y que se lleva, y los datos nombran la salud', () => {
    for (const lng of LNGS) {
      const datos = dictionaries[lng].demo.faq.find((f) => 'id' in f && f.id === 'datos')!.r;
      for (const t of [dictionaries[lng].faq.q14.a, datos]) {
        expect(t).not.toMatch(/excepción|excepció|exception/);
        expect(t).toMatch(/salud|salut|health/);
      }
    }
  });

  test('sin «formación integral», «3-4 secciones» heredadas ni «prediagnóstico digital»', () => {
    for (const lng of LNGS) {
      const d = dictionaries[lng];
      expect(d.services.s8.f7).not.toMatch(/integral|priority/);
      expect(d.services.s5.hereda).not.toMatch(/3-4/);
      expect(JSON.stringify(d)).not.toMatch(/prediagnóstico digital|prediagnòstic digital|digital pre-diagnosis/);
    }
  });
});

// Septima pasada (25/10).
describe('textos de la septima pasada', () => {
  test('la FAQ de citas usa la regla de la tarjeta', () => {
    expect(JSON.stringify(dictionaries)).not.toMatch(/una cita a la vez|una cita alhora|one appointment at a time/);
  });

  // Doc 24: la auditoria cuenta como señal si acepta en 30 dias.
  test('los 150 € de la auditoria cuentan como señal, con el plazo en todos los sitios', () => {
    for (const lng of LNGS) {
      expect(dictionaries[lng].pricing.payment.conditions).toMatch(/30/);
      expect(dictionaries[lng].pricing.payment.conditions).toMatch(/200€.*50€/);
      expect(dictionaries[lng].services.s1.ideal).toMatch(/señal|senyal|deposit/);
    }
    expect(JSON.stringify(dictionaries)).not.toMatch(/ya están pagados y se descuentan|ja estan pagats|are already paid and come off/);
  });

  test('pocos proyectos dice cuando empieza, y citas como se lleva sus datos', () => {
    for (const lng of LNGS) {
      expect(dictionaries[lng].leads.post_services).toMatch(/propuesta|proposta|proposal/);
      expect(dictionaries[lng].faq.q14.a).toMatch(/Excel/);
    }
  });
});

// Octava pasada (25/10): el aviso de TesS no choca con «Te atiendo yo».
describe('aviso de TesS', () => {
  const CHAT = leer('../components/ChatWidget.tsx');
  test('sale a los 30 segundos, se presenta como ejemplo en vivo y orienta en vez de dar precios', () => {
    expect(CHAT).toContain('setTeaser(true), 30000)');
    expect(CHAT).toMatch(/ejemplo en vivo/);
    expect(CHAT).not.toMatch(/Te respondo precios|Et responc preus|I answer pricing/);
  });
});

// ADR-121 (11/11): repaso de precios del catálogo frente al mercado. Si alguien vuelve a los precios
// de antes o deja que TesS dé cifra de lo que se añade a la gestión, esto falla.
describe('precios del ADR-121', () => {
  test('webs, tienda e inmobiliaria con precio cerrado y sin los rangos antiguos', () => {
    for (const lng of LNGS) {
      const sv = dictionaries[lng].services;
      expect(sv.s3.price).toBe('990€');
      expect(sv.s5.price).toMatch(/^2[.,]490€/);
      expect(sv.s6.price).toMatch(/^1[.,]490€/);
      expect(sv.s7.price).toMatch(/^2[.,]990€/);
      expect(sv.s8.price).toMatch(/^5[.,]900€/);
      expect(sv.s8.f8).toMatch(/4 (cuotas|quotes|instalments)/);
      expect(JSON.stringify(sv)).not.toMatch(/Desde [346][.,]000|8[.,]000€ — 12[.,]000€|\+250€/);
    }
    for (const t of [TESS, LLMS]) expect(t).not.toMatch(/desde [346][.,]000€|8[.,]000€.12[.,]000€/);
  });

  test('la inmobiliaria ya no exporta a portales y la tienda va sobre Shopify', () => {
    for (const lng of LNGS) {
      const sv = dictionaries[lng].services;
      // 17/12 (ADR-121, la C del panel): con su propio panel, a Kyero va sola; sin hablar de XML ni prometer los portales sin
      // su condicion (Witei no abre pasarelas nuevas con Idealista desde 2022).
      expect(sv.s7.f5).not.toMatch(/XML/);
      expect(sv.s7.f5).toMatch(/portal por portal|portal per portal|portal by portal/);
      expect(sv.s6.hereda).toMatch(/Shopify/);
    }
  });

  test('las tres preguntas nuevas se pintan y van al SEO', () => {
    for (const id of ['q16', 'q17', 'q18']) {
      expect(PORTADA).toContain(`t.faq.${id}`);
      expect(LAYOUT).toContain(`'${id}'`);
      for (const lng of LNGS) expect((dictionaries[lng].faq as unknown as Record<string, { q: string }>)[id].q.length).toBeGreaterThan(10);
    }
  });

  test('TesS no da cifra de lo que se añade a la gestión ni dice que ya cumple Verifactu', () => {
    expect(TESS).toMatch(/NUNCA des cifra ni horquilla de eso/);
    expect(TESS).toMatch(/NO digas que el programa ya cumple Verifactu/);
  });

  // Real Decreto-ley 43/2026 (BOE del 25/11/2026) y nota de la AEAT del 10/12/2026: antes del 6/10/2028, para todos.
  // Si no se convalida, se vuelve a las fechas de 2027 (pendiente del 8/1/2027 en la boveda) y esta prueba se cambia.
  test('TesS y llms.txt dan el plazo de Verifactu de la norma de hoy', () => {
    for (const texto of [TESS, LLMS]) {
      expect(texto).toMatch(/6 de octubre de 2028/);
      expect(texto).toMatch(/Real Decreto-ley 43\/2026/);
      expect(texto).not.toMatch(/sin publicar (todavía|aún) en el BOE|1 de julio de 2027 para autónomos/);
    }
  });

  // AEAT, preguntas frecuentes de Verifactu y de la factura electronica (10 y 14/12/2026): Word o Excel solo para escribir e
  // imprimir no estan sujetos a Verifactu, pero la factura entre empresas y autonomos sera electronica y un PDF no vale
  // (RD 238/2026). Ruben, 18/12, la A; el programa de gestion aun no emite factura electronica.
  test('TesS distingue Verifactu de la factura electrónica y no promete esta', () => {
    expect(TESS).not.toMatch(/Word, Excel o a mano: eso no servirá/);
    expect(TESS).toMatch(/un PDF de Word no cumple/);
    expect(TESS).toMatch(/si solo factura a particulares, Verifactu no le afecta/);
    expect(TESS).toMatch(/NO digas que el programa de Rubén emite factura electrónica/);
  });
});

// ADR-121 (12/11): automatizaciones en dos escalones e IA en dos caminos.
describe('automatizaciones e IA del ADR-121', () => {
  test('automatización sencilla a 690 € y la IA como servicio al final', () => {
    for (const lng of LNGS) {
      const sv = dictionaries[lng].services;
      expect(sv.s2.price).toMatch(/^690€/);
      expect(sv.s4.title).toMatch(/^09\./);
      expect(sv.s4.f7).toMatch(/990€ \+ 49€/);
      expect(JSON.stringify(sv)).not.toMatch(/1[.,]600€ — 6[.,]000€|700€ — 1[.,]800€/);
    }
  });

  test('los tramos de 90-250 € ya no se publican y la IA va incluida en los asistentes', () => {
    for (const lng of LNGS) expect(JSON.stringify(dictionaries[lng])).not.toMatch(/90[-–]250€|90€ — 250€/);
    for (const t of [TESS, LLMS]) expect(t).not.toMatch(/90[-–]250€|1[.,]600€.6[.,]000€/);
  });

  test('el orden por precio deja la IA la última', () => {
    expect(LAYOUT).toContain("['s1', 's9', 's2', 's3', 's6', 's5', 's7', 's8', 's4']");
  });
});

describe('hreflang de la portada', () => {
  // La raiz (/) redirige segun el idioma del navegador (middleware), asi que es la x-default de la portada:
  // lo que Google pide para las portadas que redirigen por idioma. Con /en, Google tomaba la raiz por una
  // copia de /es y elegia la raiz como canonica (Search Console, 21/12: /es «Duplicada»).
  test('x-default es la raiz, no un idioma', () => {
    expect(LAYOUT).toContain("'x-default': `${baseUrl}/`");
    expect(LAYOUT).not.toMatch(/'x-default': `\$\{baseUrl\}\/(es|ca|en)`/);
  });
});

// ADR-131 (25/12): la cabecera dice en que seccion estas y salta a las demas.
describe('secciones de la cabecera', () => {
  const ids = [...PORTADA.slice(PORTADA.indexOf('const secciones = ['), PORTADA.indexOf('return (\n    <div className="portada')).matchAll(/id: '([\w-]+)'/g)].map((m) => m[1]);
  // Si falta una, SeccionActual no arranca: ni linea ni nombre.
  test('cada una existe en la pagina y van en el mismo orden', () => {
    const pagina = PORTADA.replace('<TrabajosReales', '<section id="trabajos" <TrabajosReales');
    const sitio = ids.map((id) => pagina.indexOf(`<section id="${id}"`));
    expect(ids.length).toBe(9);
    expect(sitio.every((n) => n > 0)).toBe(true);
    expect([...sitio].sort((a, b) => a - b)).toEqual(sitio);
  });
});
