// Las diez paginas de servicio (ADR-126, W9; direcciones y preguntas de cierre aprobadas por Ruben el 15/12). El texto del
// catalogo NO se copia aqui: se lee de `dictionaries.ts`, la misma fuente que la portada y el schema (una sola verdad,
// PRD 4). Aqui va solo lo propio de cada pagina: su direccion en cada idioma, la pregunta de su bloque de cierre, sus
// preguntas frecuentes y su trabajo real.
//
// `escena` es la escena de lo que vive el cliente que pidio la revision del 15/12 («el martes del instalador»). Sale de
// Ruben o del banco de frases (doc 39); mientras no la haya, es `null` y la pagina no pinta nada en su sitio.
import { dictionaries, type Locale } from '../i18n/dictionaries';
import type { Trabajo } from './trabajos';

type Dic = (typeof dictionaries)['es'];
export type ClaveCatalogo = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8' | 's9';
type ClaveFaq = Extract<keyof Dic['faq'], `q${number}`>;

export interface Servicio {
  id: string;
  /** Su entrada en `dictionaries[lng].services`; el mantenimiento sale de `pricing`. */
  clave: ClaveCatalogo | 'mantenimiento';
  numero: string;
  slug: Record<Locale, string>;
  cierre: Record<Locale, string>;
  faqs: ClaveFaq[];
  trabajo?: Trabajo['id'];
  escena: Record<Locale, string> | null;
  /** Segundo parrafo, debajo de la escena (IA: que se queda y que cambia; Ruben, 25/12). */
  escenaDespues?: Record<Locale, string>;
  /** Enlace corto debajo de la escena que lleva a una de sus preguntas (la de IKEA en IA; Ruben, 15/12). */
  enlaceEscena?: { faq: ClaveFaq; texto: Record<Locale, string> };
  /** Lo que cuesta la auditoria, junto al precio de lo que va a medida (Ruben, 25/12). */
  notaPrecio?: Record<Locale, string>;
  /** Lo que no entra en este servicio; sin el, la lista comun de `pricing.not_included` (Ruben, 25/12). */
  noEntra?: Record<Locale, string>;
}

export const FAMILIA_SERVICIOS: Record<Locale, string> = { es: 'servicios', ca: 'serveis', en: 'services' };

export const SERVICIOS: Servicio[] = [
  {
    // Escena (Ruben, 15/12): los papeles que le pesan a un taller real (amigo de Ruben, doc 32) y lo que contesta la auditoria:
    // cuantas horas y por donde empezar.
    id: 'auditoria', clave: 's1', numero: '01', faqs: ['q8', 'q19', 'q7'],
    escena: {
      es: 'Llegas al viernes con la sensación de que la semana se te ha ido en papeles: presupuestos, facturas, pedidos. Sabes que algo se come las horas, pero no cuántas ni por dónde empezar.',
      ca: 'Arribes al divendres amb la sensació que la setmana se t’ha anat en papers: pressupostos, factures, comandes. Saps que alguna cosa et menja les hores, però no quantes ni per on començar.',
      en: 'You get to Friday feeling the week has gone on paperwork: quotes, invoices, orders. You know something is eating your hours, but not how many, or where to start.',
    },
    slug: { es: 'auditoria-de-procesos', ca: 'auditoria-de-processos', en: 'process-audit' },
    cierre: {
      es: '¿Sabes en qué se te van las horas cada semana?',
      ca: 'Saps en què se te’n van les hores cada setmana?',
      en: 'Do you know where your hours go each week?',
    },
  },
  {
    // Escena y pregunta de cierre (Ruben, 15/12): el dolor no son las citas perdidas, que lo tienen asumido, sino el dia de
    // descanso con el movil. Sale de Betty (Estetica Kapriz, 1/10, doc 13; banco de frases, doc 39, resumida).
    id: 'citas', clave: 's9', numero: '02', faqs: ['q10', 'q11', 'q22'], trabajo: 'peluqueria',
    escena: {
      es: 'El lunes cierras para descansar. Y te lo pasas con el móvil: los recordatorios de la semana, uno a uno, y de paso contestando a quien quiere hora para el martes.',
      ca: 'El dilluns tanques per descansar. I te’l passes amb el mòbil: els recordatoris de la setmana, un per un, i de passada contestant qui vol hora per a dimarts.',
      en: 'Monday is your day off. And you spend it on your phone: this week’s reminders, one by one, and replying to whoever wants a slot on Tuesday.',
    },
    slug: { es: 'programa-de-citas', ca: 'programa-de-cites', en: 'appointment-booking' },
    cierre: {
      es: '¿Cuánto rato de tu día libre se te va mandando recordatorios?',
      ca: 'Quanta estona del teu dia lliure se te’n va enviant recordatoris?',
      en: 'How much of your day off goes on sending reminders?',
    },
  },
  {
    // Escena (Ruben, 15/12): las facturas para la gestoria, la tarea repetida que vive casi cualquier negocio.
    id: 'automatizaciones', clave: 's2', numero: '03', faqs: ['q19', 'q9', 'q13'],
    escena: {
      es: 'Cada factura que te llega por correo la descargas, le cambias el nombre y la subes a la carpeta de la gestoría. Una a una, todos los meses.',
      ca: 'Cada factura que t’arriba per correu la descarregues, li canvies el nom i la puges a la carpeta de la gestoria. Una per una, cada mes.',
      en: 'Every invoice that lands in your inbox, you download, rename and upload to your accountant’s folder. One by one, every month.',
    },
    slug: { es: 'automatizaciones', ca: 'automatitzacions', en: 'automations' },
    cierre: {
      es: '¿Qué tarea repites cada semana copiando datos de un sitio a otro?',
      ca: 'Quina tasca repeteixes cada setmana copiant dades d’un lloc a un altre?',
      en: 'Which task do you repeat every week, copying data from one place to another?',
    },
  },
  {
    // Escena y pregunta de cierre (Ruben, 15/12): el dolor no es no tener web, sino creer que con tenerla ya esta; tiene que
    // invitar a hacer algo. Sin prometer visitas ni medirlas: la Web Esencial no lleva analitica (sin cookies).
    id: 'web-esencial', clave: 's3', numero: '04', faqs: ['q1', 'q5', 'q12', 'q6'],
    escena: {
      es: 'Tienes web y quedó bonita. Entra gente, mira las fotos y se va sin escribirte, porque nada le dice qué hacer.',
      ca: 'Tens web i va quedar bonica. Hi entra gent, mira les fotos i se’n va sense escriure’t, perquè res no li diu què ha de fer.',
      en: 'You have a website, and it looks nice. People come in, look at the photos and leave without getting in touch, because nothing tells them what to do.',
    },
    slug: { es: 'pagina-web', ca: 'pagina-web', en: 'website' },
    cierre: {
      es: '¿Qué le pide tu web a quien entra?',
      ca: 'Què li demana la teva web a qui hi entra?',
      en: 'What does your website ask visitors to do?',
    },
  },
  {
    // Escena y pregunta de cierre (Ruben, 15/12): vender a mano por Instagram cuando ya has cerrado (el mismo dolor que el de
    // Citas: el rato que deberia ser tuyo). Propuesta de Claude; Ruben no tenia el dolor detectado en un caso real.
    id: 'tienda', clave: 's6', numero: '05', faqs: ['q17', 'q18', 'q9'],
    escena: {
      es: 'Cierras la tienda y empieza la otra: contestar por Instagram si queda la talla M, mandar fotos, esperar el Bizum y apuntar direcciones. Y mañana, antes de abrir, a Correos.',
      ca: 'Tanques la botiga i comença l’altra: contestar per Instagram si queda la talla M, enviar fotos, esperar el Bizum i apuntar adreces. I demà, abans d’obrir, a Correus.',
      en: 'You close the shop and the other one opens: answering on Instagram whether there’s still a size M, sending photos, waiting for the Bizum payment and writing down addresses. And tomorrow, before opening, off to the post office.',
    },
    slug: { es: 'tienda-online', ca: 'botiga-online', en: 'online-store' },
    cierre: {
      es: '¿Cuánto rato después de cerrar se te va en pedidos por Instagram?',
      ca: 'Quanta estona després de tancar se te’n va en comandes per Instagram?',
      en: 'How much time after closing goes on Instagram orders?',
    },
  },
  {
    // Escena (Ruben, 15/12): el mismo fin que la Web Esencial (que el visitante haga algo), desde quien ya tiene una web grande.
    id: 'web-completa', clave: 's5', numero: '06', faqs: ['q1', 'q5', 'q12'], trabajo: 'argen',
    escena: {
      es: 'Tu web tiene de todo: galería, varias secciones, hasta un blog que escribiste una temporada. Y aun así, quien entra mira y se va sin escribirte, porque nada le dice qué hacer.',
      ca: 'La teva web té de tot: galeria, diverses seccions, fins i tot un blog que vas escriure una temporada. I tot i així, qui hi entra mira i se’n va sense escriure’t, perquè res no li diu què ha de fer.',
      en: 'Your website has it all: a gallery, several sections, even a blog you kept up for a while. And still, people look around and leave without getting in touch, because nothing tells them what to do.',
    },
    slug: { es: 'web-completa', ca: 'web-completa', en: 'full-website' },
    cierre: {
      es: '¿Tu web de ahora te trae clientes o solo está ahí?',
      ca: 'La teva web d’ara et porta clients o només hi és?',
      en: 'Does your current website bring you customers, or is it just there?',
    },
  },
  {
    // Escena (Ruben, 15/12): dos hechos reales en un mismo momento: los 7 idiomas que pidio una agencia de Lloret (doc 32) y
    // los 8-16 s que tardaban en el movil las webs de los programas de dos agencias de Lloret (medida de Teselar, q16).
    id: 'web-inmobiliaria', clave: 's7', numero: '07', faqs: ['q3', 'q16', 'q5'],
    escena: {
      es: 'Un comprador holandés te encuentra en Google y abre tu web en el móvil: tarda dieciséis segundos, y está en castellano. Antes de ver tu primer piso, ya está en un portal, leyéndolos en su idioma junto a los de otras agencias.',
      ca: 'Un comprador holandès et troba a Google i obre la teva web al mòbil: triga setze segons, i està en castellà. Abans de veure el teu primer pis, ja és en un portal, llegint-los en el seu idioma al costat dels d’altres agències.',
      en: 'A Dutch buyer finds you on Google and opens your website on their phone: it takes sixteen seconds, and it’s in Spanish. Before they’ve seen your first property, they’re on a portal, reading listings in their own language next to other agencies’.',
    },
    slug: { es: 'web-inmobiliaria', ca: 'web-immobiliaria', en: 'real-estate-website' },
    cierre: {
      es: 'Si un comprador de fuera abre tu web en el móvil, ¿la puede leer en su idioma sin esperar?',
      ca: 'Si un comprador de fora obre la teva web al mòbil, la pot llegir en el seu idioma sense esperar?',
      en: 'If a buyer from abroad opens your website on their phone, can they read it in their own language without waiting?',
    },
  },
  {
    // Escena y pregunta de cierre (Ruben, 15/12): dos lectores, quien lo lleva a mano y quien paga un programa generico por
    // usuario que no le encaja. Sin partes ni tecnicos: tambien es para una gestoria, un despacho o una fabrica.
    id: 'gestion', clave: 's8', numero: '08', faqs: ['q7', 'q19', 'q14', 'q15'], trabajo: 'demo',
    notaPrecio: {
      es: 'Según cuántos procesos elijas: de tres a nueve, combinados como quieras.',
      ca: 'Segons quants processos triïs: de tres a nou, combinats com vulguis.',
      en: 'Depending on how many processes you choose: three to nine, combined however you like.',
    },
    escena: {
      es: 'O lo llevas entre el WhatsApp, un par de Excel y la libreta, y cuando un cliente pregunta cómo va lo suyo, te toca buscarlo en todos. O pagas cada mes un programa por usuario, con la mitad de cosas que no usas, y lo que no hace a tu manera lo sigues apuntando en un Excel aparte.',
      ca: 'O ho portes entre el WhatsApp, un parell d’Excels i la llibreta, i quan un client et pregunta com va el que t’ha encarregat, ho has de buscar a tot arreu. O pagues cada mes un programa per usuari, amb la meitat de coses que no fas servir, i el que no fa a la teva manera ho continues apuntant en un Excel a part.',
      en: 'Either you keep it all between WhatsApp, a couple of spreadsheets and a notebook, and when a customer asks for an update, you have to dig through all of them. Or you pay a monthly per-user fee for software you only use half of, and whatever it can’t do your way, you still track in a separate spreadsheet.',
    },
    slug: { es: 'programa-de-gestion', ca: 'programa-de-gestio', en: 'management-software' },
    cierre: {
      es: '¿En cuántos sitios tienes que mirar hoy cuando un cliente te pregunta cómo va lo suyo?',
      ca: 'En quants llocs has de mirar avui quan un client et pregunta com va el que t’ha encarregat?',
      en: 'How many places do you have to check today when a customer asks for an update?',
    },
  },
  {
    // Escena (Ruben, 15/12): para quien ya quiere hacer mas con la misma gente (la idea del caso de IKEA: liberar a la gente
    // buena de lo repetitivo), con una tarea que tiene cualquier empresa y no solo la parte comercial.
    id: 'ia', clave: 's4', numero: '09', faqs: ['q8', 'q23', 'q21', 'q4', 'q11', 'q14', 'q15'], trabajo: 'asistente',
    notaPrecio: {
      es: 'La auditoría cuesta 150 € + IVA, que se descuentan si aceptas la propuesta en los 30 días siguientes.',
      ca: 'L’auditoria costa 150 € + IVA, que es descompten si acceptes la proposta en els 30 dies següents.',
      en: 'The audit costs €150 + VAT, deducted if you accept the proposal within the following 30 days.',
    },
    noEntra: {
      es: 'Las licencias de IA de tu equipo (ChatGPT, Claude, Copilot…): van a tu nombre y las pagas tú. La IA de los asistentes que construyo sí va incluida en su cuota, hasta 500 conversaciones al mes. Lo que pidas fuera de lo acordado se presupuesta aparte.',
      ca: 'Les llicències d’IA del teu equip (ChatGPT, Claude, Copilot…): van a nom teu i les pagues tu. La IA dels assistents que construeixo sí que va inclosa en la seva quota, fins a 500 converses al mes. El que demanis fora del que hem acordat es pressuposta a part.',
      en: 'Your team’s AI licences (ChatGPT, Claude, Copilot…): they are in your name and you pay for them. The AI in the assistants I build is included in their fee, up to 500 conversations a month. Anything you ask for beyond what we agreed is quoted separately.',
    },
    enlaceEscena: {
      faq: 'q21',
      texto: { es: 'Mira lo que hizo IKEA', ca: 'Mira què va fer IKEA', en: 'See what IKEA did' },
    },
    escena: {
      es: 'Cada semana, alguien de tu equipo pasa horas con los presupuestos: buscar lo que se habló, copiar los precios, pegarlo todo. Es de los que más saben de tu negocio, y lo tienes haciendo de fotocopiadora.',
      ca: 'Cada setmana, algú del teu equip passa hores amb els pressupostos: buscar el que es va parlar, copiar els preus, enganxar-ho tot. És dels qui més en saben, del teu negoci, i el tens fent de fotocopiadora.',
      en: 'Every week, someone on your team spends hours on quotes: finding what was agreed, copying the prices, pasting it all together. They’re one of the people who know your business best, and you’ve got them working as a photocopier.',
    },
    escenaDespues: {
      es: 'Tu equipo sigue con lo que ya usa, aunque sea un Excel. Lo que cambia es que, en vez de buscarlo y copiarlo, se lo pide a la IA y lo revisa.',
      ca: 'El teu equip continua amb el que ja fa servir, encara que sigui un Excel. El que canvia és que, en comptes de buscar-ho i copiar-ho, ho demana a la IA i ho revisa.',
      en: 'Your team keeps what it already uses, even if it’s an Excel file. What changes is that, instead of looking things up and copying them, they ask the AI and check the result.',
    },
    slug: { es: 'ia-para-empresas', ca: 'ia-per-a-empreses', en: 'ai-for-business' },
    cierre: {
      es: '¿Qué tarea de cada día te gustaría encontrarte hecha y solo revisarla?',
      ca: 'Quina tasca de cada dia t’agradaria trobar-te feta i només revisar-la?',
      en: 'Which daily task would you like to find already done, so you only have to check it?',
    },
  },
  {
    // Escena y pregunta de cierre (Ruben, 15/12): el mantenimiento cubre casi todo (web, automatizaciones, gestion, IA), no
    // solo la web. Lo del dominio caducado es real (Instalaciones AG, doc 29). La direccion se queda en `mantenimiento-web`.
    id: 'mantenimiento', clave: 'mantenimiento', numero: '', faqs: ['q6', 'q13', 'q15'],
    escena: {
      es: 'Un día, lo que te montaron deja de funcionar sin avisar: caduca el dominio de la web, la automatización deja de mandar las facturas, el programa no abre. Y quien te lo hizo ya no contesta al teléfono.',
      ca: 'Un dia, el que et van muntar deixa de funcionar sense avisar: caduca el domini de la web, l’automatització deixa d’enviar les factures, el programa no s’obre. I qui t’ho va fer ja no contesta el telèfon.',
      en: 'One day, what was set up for you stops working without warning: the website’s domain expires, the automation stops sending the invoices, the program won’t open. And whoever built it no longer answers the phone.',
    },
    slug: { es: 'mantenimiento-web', ca: 'manteniment-web', en: 'website-maintenance' },
    cierre: {
      es: '¿Quién se entera primero si algo de lo que usas deja de funcionar un domingo?',
      ca: 'Qui se n’assabenta primer si alguna cosa del que fas servir deixa de funcionar un diumenge?',
      en: 'Who finds out first if something you rely on stops working on a Sunday?',
    },
  },
];

export const rutaServicio = (s: Servicio, lng: Locale) => `/${lng}/${FAMILIA_SERVICIOS[lng]}/${s.slug[lng]}`;

export function servicioPorSlug(lng: Locale, familia: string, slug: string): Servicio | undefined {
  if (FAMILIA_SERVICIOS[lng] !== familia) return undefined;
  return SERVICIOS.find((s) => s.slug[lng] === slug);
}

export function servicioDeClave(clave: ClaveCatalogo): Servicio {
  const s = SERVICIOS.find((x) => x.clave === clave);
  if (!s) throw new Error(`Servicio sin pagina: ${clave}`);
  return s;
}

export interface Bloque {
  titulo?: string;
  precio?: string;
  items: string[];
}

/** El contenido de la pagina, leido del diccionario del idioma (la misma copia que ve la portada). */
export function contenidoServicio(s: Servicio, lng: Locale) {
  const t = dictionaries[lng];
  if (s.clave === 'mantenimiento') {
    const p = t.pricing;
    return {
      titulo: p.title,
      ideal: p.subtitle,
      precio: `${p.basic.price} — ${p.plus.price} ${p.basic.period}`,
      notas: [p.basic.desc],
      bloques: [
        { titulo: p.basic.title, precio: `${p.basic.price} ${p.basic.period}`, items: [p.basic.f1, p.basic.f2, p.basic.f3, p.basic.f4] },
        { titulo: p.plus.title, precio: `${p.plus.price} ${p.plus.period}`, items: [p.plus.desc, p.plus.f1, p.plus.f2, p.plus.f3, p.plus.f4] },
      ] as Bloque[],
    };
  }
  const d = t.services[s.clave] as Record<string, string>;
  // En la gestion, el «paso» va en la seccion de los procesos (ADR-134), no como nota de lo que incluye.
  const notas = (s.id === 'gestion' ? [] : ['paso', 'planes', 'hereda']).map((k) => d[k]).filter(Boolean);
  const items = Object.keys(d)
    .filter((k) => /^f\d+$/.test(k))
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    .map((k) => d[k]);
  return { titulo: d.title.replace(/^\d+\.\s*/, ''), ideal: d.ideal, precio: d.price, notas, bloques: [{ items }] as Bloque[] };
}

export const ETIQUETAS_SERVICIO: Record<Locale, {
  inicio: string; servicios: string; paraQuien: string; precio: string; incluye: string; noEntra: string;
  funcionando: string; preguntas: string; iva: string; otros: string; sectores: string;
}> = {
  es: {
    inicio: 'Inicio', servicios: 'Servicios', paraQuien: 'Para quién es', precio: 'Precio', incluye: 'Qué incluye',
    noEntra: 'Lo que no entra', funcionando: 'Míralo funcionando', preguntas: 'Preguntas', iva: '+ IVA',
    otros: 'Otros servicios', sectores: 'Para tu sector',
  },
  ca: {
    inicio: 'Inici', servicios: 'Serveis', paraQuien: 'Per a qui és', precio: 'Preu', incluye: 'Què inclou',
    noEntra: 'El que no hi entra', funcionando: 'Mira-ho funcionant', preguntas: 'Preguntes', iva: '+ IVA',
    otros: 'Altres serveis', sectores: 'Per al teu sector',
  },
  en: {
    inicio: 'Home', servicios: 'Services', paraQuien: 'Who it’s for', precio: 'Price', incluye: 'What’s included',
    noEntra: 'What’s not included', funcionando: 'See it working', preguntas: 'Questions', iva: '+ VAT',
    otros: 'Other services', sectores: 'For your trade',
  },
};
