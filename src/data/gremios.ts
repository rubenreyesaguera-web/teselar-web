// Las paginas de gremio (ADR-126, W2 y W4; plan de paginas, fase 2). Cada gremio existe solo en los idiomas de W4: el
// ingles, solo en los gremios con mucho cliente extranjero (peluqueria y estetica; inmobiliarias en la F3). Una pagina que
// no existe en un idioma da 404 de verdad, no sale en el sitemap ni en `hreflang`, y su selector de idioma lleva a la
// portada de ese idioma (UX/UI, «Navegacion»).
//
// Contenido propio de cada una (PRD 5), nunca el mismo texto cambiando el nombre: el problema en palabras del gremio, su
// ejemplo (un dia sin y con la pieza), su pregunta frecuente, los servicios que le sirven (con un texto que es una busqueda
// real), su trabajo real y la pregunta de su bloque de cierre. Los hechos salen de la boveda (docs 13, 26 y 29; banco de
// frases, doc 39): nada inventado (ADR-025).
import { dictionaries, type Locale } from '../i18n/dictionaries';
import type { Servicio } from './servicios';
import type { Trabajo } from './trabajos';

type ClaveFaq = Servicio['faqs'][number];

export interface TextosGremio {
  /** Nombre corto, para el pie, las migas y los enlaces desde los servicios. */
  nombre: string;
  /** El titular: el problema del gremio en sus palabras. */
  titulo: string;
  entradilla: string;
  /** Para la etiqueta `description`: 150-158 caracteres como mucho. */
  descripcion: string;
  /** Un dia sin y con la pieza; `etiquetaCon` nombra la pieza («Con tu página de citas»). */
  ejemplo: { sin: string; con: string; etiquetaCon: string };
  /** Un texto por servicio de `servicios`, en el mismo orden: una busqueda real, no «haz clic aqui». */
  enlaces: string[];
  /** Sus preguntas propias (dos o tres), antes de las del catalogo. */
  preguntas: { q: string; a: string }[];
  cierre: string;
  /** La linea de precio de un servicio solo en este gremio (id del servicio → texto), si dice algo propio de el. */
  precios?: Record<string, string>;
}

export interface Gremio {
  id: string;
  idiomas: Locale[];
  slug: Partial<Record<Locale, string>>;
  /** Ids de `SERVICIOS` a los que enlaza (dos como minimo). */
  servicios: string[];
  /** Las del catalogo que le tocan, despues de las suyas (decidido con Ruben el 15/12: dos propias y una del catalogo). */
  faqs: ClaveFaq[];
  trabajo?: Trabajo['id'];
  textos: Partial<Record<Locale, TextosGremio>>;
}

export const FAMILIA_GREMIOS: Record<Locale, string> = { es: 'sectores', ca: 'sectors', en: 'sectors' };

export const GREMIOS: Gremio[] = [
  {
    // Hechos: Betty (Estetica Kapriz, doc 13, 1/10): contesta los WhatsApp buscando huecos durante el dia y lo de fuera de
    // horario al dia siguiente; no deja un servicio para coger el telefono; vende bonos. La barberia de Lloret (doc 13,
    // 24/09): las citas le llegan por WhatsApp y por Google. Remei (doc 13): telefono y papel. Las poses solapadas, los bonos
    // el correo opcional y los tres idiomas de la reserva existen en el programa de citas (teselar-citas, D6, D10, D91 y D98). El asistente de WhatsApp no se
    // promete aqui: lo contesta la q10 del catalogo. Textos decididos con Ruben el 15/12 (titular, ejemplo y preguntas: C, ok, C).
    id: 'peluqueria', idiomas: ['es', 'ca', 'en'],
    slug: { es: 'peluqueria-y-estetica', ca: 'perruqueria-i-estetica', en: 'hair-and-beauty-salons' },
    servicios: ['citas', 'web-esencial'], faqs: ['q10'], trabajo: 'reservas',
    textos: {
      es: {
        nombre: 'Peluquería y estética',
        titulo: 'Te piden hora por WhatsApp y por Google mientras tienes las manos ocupadas con otra clienta.',
        entradilla: 'Tu clienta reserva sola, cuando le va bien, en tu página de citas. La cita te aparece en la agenda, el recordatorio le llega sin que escribas nada y tú sigues con la que tienes delante.',
        descripcion: 'Programa de citas para peluquerías, barberías y estética de la Costa Brava: tus clientas reservan solas y les llega el recordatorio. 150 € + 29 €/mes + IVA.',
        ejemplo: {
          etiquetaCon: 'Con tu página de citas',
          sin: 'Estás con una clienta y el móvil no para: una pide hora para el sábado, otra quiere cambiar la suya y otra pregunta cuánto cuesta el alisado. No lo coges, claro. Contestas en un hueco, con la libreta delante buscando dónde cabe cada una, y lo que entra cuando ya has cerrado se queda para mañana.',
          con: 'La que quiere hora reserva sola desde tu Instagram, tu ficha de Google o el enlace que le mandas con una respuesta rápida de WhatsApp. Solo ve los huecos que de verdad tienes libres, con el tiempo de pose contado: mientras a una le hace efecto el color, ese rato se lo puedes dar a otra. La cita te sale en el Google Calendar y el día antes le llega el recordatorio por correo.',
        },
        enlaces: ['Programa de citas para peluquerías y centros de estética', 'Página web para tu peluquería, con el botón de reservar'],
        preguntas: [
          {
            q: '¿Y si vendo bonos de sesiones?',
            a: 'Los apuntas en el programa con su precio y sus sesiones. Cada vez que la clienta viene, se descuenta una, y en el correo de confirmación ve cuántas le quedan. El bono se apunta, no se cobra: lo sigues cobrando como hoy.',
          },
          {
            q: '¿Y la clienta de toda la vida que prefiere llamarme?',
            a: 'La apuntas tú en el mismo programa: la cita ocupa su hueco y nadie puede reservar encima. Si te deja su correo, el recordatorio le llega igual.',
          },
          {
            q: '¿Y mis clientas de fuera?',
            a: 'La página de reserva y los correos salen en castellano, catalán o inglés. En francés o en holandés, de momento no.',
          },
        ],
        cierre: '¿Cuántas citas contestas al día en el hueco entre una clienta y otra?',
      },
      ca: {
        nombre: 'Perruqueria i estètica',
        titulo: 'Et demanen hora per WhatsApp i per Google mentre tens les mans ocupades amb una altra clienta.',
        entradilla: 'La teva clienta reserva sola, quan li va bé, a la teva pàgina de cites. La cita t’apareix a l’agenda, el recordatori li arriba sense que escriguis res i tu continues amb la que tens davant.',
        descripcion: 'Programa de cites per a perruqueries, barberies i estètica de la Costa Brava: les clientes reserven soles i els arriba el recordatori. 150 € + 29 €/mes + IVA.',
        ejemplo: {
          etiquetaCon: 'Amb la teva pàgina de cites',
          sin: 'Estàs amb una clienta i el mòbil no para: una demana hora per dissabte, una altra vol canviar la seva i una altra pregunta quant costa l’allisat. No l’agafes, és clar. Contestes en un forat, amb la llibreta al davant buscant on hi cap cadascuna, i el que entra quan ja has tancat es queda per a demà.',
          con: 'La que vol hora reserva sola des del teu Instagram, la teva fitxa de Google o l’enllaç que li envies amb una resposta ràpida de WhatsApp. Només veu els forats que de debò tens lliures, amb el temps de posa comptat: mentre a una li fa efecte el color, aquella estona la pots donar a una altra. La cita et surt al Google Calendar i el dia abans li arriba el recordatori per correu.',
        },
        enlaces: ['Programa de cites per a perruqueries i centres d’estètica', 'Pàgina web per a la teva perruqueria, amb el botó de reservar'],
        preguntas: [
          {
            q: 'I si venc bons de sessions?',
            a: 'Els apuntes al programa amb el seu preu i les seves sessions. Cada vegada que la clienta ve, se’n descompta una, i al correu de confirmació veu quantes li’n queden. El bo s’apunta, no es cobra: el continues cobrant com avui.',
          },
          {
            q: 'I la clienta de tota la vida que prefereix trucar-me?',
            a: 'L’apuntes tu al mateix programa: la cita ocupa el seu forat i ningú no hi pot reservar al damunt. Si et deixa el correu, el recordatori li arriba igual.',
          },
          {
            q: 'I les meves clientes de fora?',
            a: 'La pàgina de reserva i els correus surten en castellà, català o anglès. En francès o en neerlandès, de moment no.',
          },
        ],
        cierre: 'Quantes cites contestes al dia en el forat entre una clienta i una altra?',
      },
      en: {
        nombre: 'Hair and beauty salons',
        titulo: 'Clients ask for appointments on WhatsApp and Google while your hands are busy with someone else.',
        entradilla: 'Your client books on her own, whenever suits her, on your booking page. The appointment shows up in your diary, she gets the reminder without you typing a thing, and you carry on with the client in front of you.',
        descripcion: 'Booking software for hair salons, barbers and beauty salons on the Costa Brava: clients book on their own and get a reminder. €150 + €29/month, + VAT.',
        ejemplo: {
          etiquetaCon: 'With your booking page',
          sin: 'You’re with a client and your phone won’t stop: one wants a slot on Saturday, another wants to move hers, another asks how much hair straightening costs. You don’t pick up, of course. You reply in a gap, with the appointment book open, working out where each one fits, and whatever comes in after closing waits until tomorrow.',
          con: 'Whoever wants a slot books on her own from your Instagram, your Google listing or the link you send with a WhatsApp quick reply. She only sees the slots you really have free, with processing time counted: while the colour develops on one client, that time can go to another. The appointment appears in your Google Calendar, and the day before she gets a reminder by email.',
        },
        enlaces: ['Booking software for hair and beauty salons', 'A website for your salon, with a Book button'],
        preguntas: [
          {
            q: 'What if I sell packages of sessions?',
            a: 'You record them in the system with their price and number of sessions. Each time the client comes in, one is deducted, and her confirmation email shows how many she has left. The package is recorded, not charged: you keep taking payment as you do today.',
          },
          {
            q: 'And the long-standing client who’d rather phone me?',
            a: 'You add her yourself in the same system: the appointment takes its slot and nobody can book over it. If she gives you her email, she gets the reminder too.',
          },
          {
            q: 'What about my clients from abroad?',
            a: 'The booking page and the emails come in Spanish, Catalan or English. Not in French or Dutch, for now.',
          },
        ],
        cierre: 'How many booking messages do you answer each day in the gaps between clients?',
      },
    },
  },
  {
    // Hechos: el lead instalador (doc 29), sin nombrarle ni nada que le identifique (Ruben, 15/12: la C, sin la maquina ni el
    // Excel ni el Word): todo va a un mismo grupo de WhatsApp (fotos, incidencias, horas, materiales) y se mezcla; casi nunca
    // empiezan ni acaban en el taller. Ruben (24/10, Lecciones/09): avisos y obras y mantenimientos, con el mismo peso.
    // SynKronos (Lecciones/09, FSM): la gente de obra no tiene correo corporativo. Lo que se promete esta en el catalogo de
    // gestion (s8: partes con fotos y firma, fichajes, sin cobertura, facturas que salen de lo hecho, avisos de revision).
    id: 'instaladores', idiomas: ['es', 'ca'],
    slug: { es: 'instaladores', ca: 'instal-ladors' },
    servicios: ['gestion', 'auditoria', 'web-esencial'], faqs: ['q20'], trabajo: 'demo',
    textos: {
      es: {
        nombre: 'Instaladores',
        titulo: 'Fotos, horas, material y el aviso urgente, todo mezclado en el mismo grupo de WhatsApp.',
        entradilla: 'Cada aviso y cada obra con su ficha: quién va, qué se ha hecho, cuántas horas y qué material, con las fotos dentro. Lo ves desde la oficina o desde el móvil, y si añades la facturación, la factura sale de lo que se ha hecho.',
        descripcion: 'Programa para fontaneros, electricistas e instaladores de clima: avisos, partes con fotos y firma, fichajes desde la obra y facturas que salen del parte.',
        ejemplo: {
          etiquetaCon: 'Con tu programa',
          sin: 'Lunes a primera hora. En el grupo hay sesenta mensajes del fin de semana: fotos de una caldera, alguien que pide un codo de 20, las horas del viernes de uno de tus técnicos y, en medio, el aviso de una comunidad que se ha quedado sin agua caliente. A fin de mes cuadras las horas a mano, porque nadie empieza ni acaba la jornada en el taller. Y la factura la haces copiando lo que encuentras en el grupo.',
          con: 'El aviso entra con su dirección y se lo asignas a un técnico, que lo ve en el móvil. Allí apunta las horas, el material y las fotos, y el cliente firma el parte en la pantalla; si en el sótano no hay cobertura, se guarda y se envía al salir. Ficha desde la obra, no desde el taller. Y con la pieza de facturación, la factura sale del parte, sin volver a escribir nada.',
        },
        enlaces: ['Programa para gestionar avisos, técnicos y partes', 'Auditoría: cuántas horas se te van en papeles', 'Página web con un formulario para pedir avisos'],
        preguntas: [
          {
            q: '¿Sirve también para los mantenimientos, no solo para los avisos?',
            a: 'Sí, desde el principio. Lo que llega sin avisar entra como aviso; lo programado, como la revisión de una caldera o el contrato de mantenimiento de una comunidad, lleva su fecha y te avisa cuando toca, con el historial de cada instalación a mano.',
          },
          {
            q: 'Mis técnicos no tienen correo de empresa. ¿Pueden entrar igual?',
            a: 'Sí. Entran con un nombre de usuario, y la cuenta se la creo yo al darlos de alta.',
          },
        ],
        cierre: '¿Cuántos mensajes tienes ahora mismo sin leer en el grupo de la empresa?',
        // Web y programa juntos: la conexion va incluida, porque la web no lleva el -15 % del proyecto combinado (Ruben, 16/12).
        precios: { 'web-esencial': '990€ + IVA. Si tienes también el programa, el aviso entra solo en él, sin coste.' },
      },
      ca: {
        nombre: 'Instal·ladors',
        titulo: 'Fotos, hores, material i l’avís urgent, tot barrejat al mateix grup de WhatsApp.',
        entradilla: 'Cada avís i cada obra amb la seva fitxa: qui hi va, què s’ha fet, quantes hores i quin material, amb les fotos a dins. Ho veus des de l’oficina o des del mòbil, i si hi afegeixes la facturació, la factura surt del que s’ha fet.',
        descripcion: 'Programa per a lampistes, electricistes i instal·ladors de clima: avisos, parts amb fotos i signatura, fitxatges des de l’obra i factures que surten del part.',
        ejemplo: {
          etiquetaCon: 'Amb el teu programa',
          sin: 'Dilluns a primera hora. Al grup hi ha seixanta missatges del cap de setmana: fotos d’una caldera, algú que demana un colze de 20, les hores del divendres d’un dels teus tècnics i, enmig, l’avís d’una comunitat que s’ha quedat sense aigua calenta. A final de mes quadres les hores a mà, perquè ningú no comença ni acaba la jornada al taller. I la factura la fas copiant el que trobes al grup.',
          con: 'L’avís entra amb la seva adreça i l’assignes a un tècnic, que el veu al mòbil. Allà apunta les hores, el material i les fotos, i el client signa el part a la pantalla; si al soterrani no hi ha cobertura, es desa i s’envia en sortir. Fitxa des de l’obra, no des del taller. I amb la peça de facturació, la factura surt del part, sense tornar a escriure res.',
        },
        enlaces: ['Programa per gestionar avisos, tècnics i parts', 'Auditoria: quantes hores se te’n van en papers', 'Pàgina web amb un formulari per demanar avisos'],
        preguntas: [
          {
            q: 'També serveix per als manteniments, no només per als avisos?',
            a: 'Sí, des del principi. El que arriba sense avisar entra com a avís; el que és programat, com la revisió d’una caldera o el contracte de manteniment d’una comunitat, porta la seva data i t’avisa quan toca, amb l’historial de cada instal·lació a mà.',
          },
          {
            q: 'Els meus tècnics no tenen correu d’empresa. Hi poden entrar igualment?',
            a: 'Sí. Hi entren amb un nom d’usuari, i el compte els el creo jo quan els dono d’alta.',
          },
        ],
        cierre: 'Quants missatges tens ara mateix sense llegir al grup de l’empresa?',
        precios: { 'web-esencial': '990€ + IVA. Si també tens el programa, l’avís hi entra sol, sense cost.' },
      },
    },
  },
];

// El precio bajo cada enlace (Ruben, 15/12: la A, tras la segunda pasada del ensayo). Donde el precio corto del catalogo
// confundia («150€ — 450€ + desde 29€/mes», «5.900€ por pieza»: «¿que es una pieza?, ¿hay cuota despues?»), la frase del
// catalogo que lo explica; las cifras, las del diccionario (s9.planes_corto; s8.paso y s8.f9). Los demas, su precio + IVA.
const PRECIO_EXPLICADO: Record<string, Record<Locale, string>> = {
  citas: {
    es: `${dictionaries.es.services.s9.planes_corto} Todo, + IVA.`,
    ca: `${dictionaries.ca.services.s9.planes_corto} Tot, + IVA.`,
    en: `${dictionaries.en.services.s9.planes_corto} All + VAT.`,
  },
  gestion: {
    // Las piezas con su nombre del catalogo y un solo mantenimiento por cliente (ADR-121, 12/11; Ruben, 16/12: la A).
    es: 'Tres piezas: clientes y contratos; técnicos y avisos (con partes y fichajes); facturación y stock. 5.900€ cada una; dos juntas, 10.915€; las tres, 15.930€, + IVA. El primer año de mantenimiento, incluido; después, uno solo de 60€/mes para todo lo que te monte.',
    ca: 'Tres peces: clients i contractes; tècnics i avisos (amb parts i fitxatges); facturació i estoc. 5.900€ cadascuna; dues juntes, 10.915€; les tres, 15.930€, + IVA. El primer any de manteniment, inclòs; després, un de sol de 60€/mes per a tot el que et munti.',
    en: 'Three modules: customers and contracts; technicians and call-outs (with job sheets and clocking in); invoicing and stock. 5,900€ each; two together, 10,915€; all three, 15,930€, + VAT. The first year of maintenance included; after that, a single 60€/month plan for everything I set up.',
  },
};

/** La frase de precio que explica un servicio en la pagina de gremio, o `undefined` si basta su precio corto. */
export function precioExplicado(servicioId: string, lng: Locale): string | undefined {
  return PRECIO_EXPLICADO[servicioId]?.[lng];
}

export function rutaGremio(g: Gremio, lng: Locale): string | undefined {
  return g.idiomas.includes(lng) && g.slug[lng] ? `/${lng}/${FAMILIA_GREMIOS[lng]}/${g.slug[lng]}` : undefined;
}

export function gremioPorSlug(lng: Locale, familia: string, slug: string): Gremio | undefined {
  if (familia !== FAMILIA_GREMIOS[lng]) return undefined;
  return GREMIOS.find((g) => g.idiomas.includes(lng) && g.slug[lng] === slug);
}

/** Los gremios a los que sirve un servicio, en un idioma: los que lo enlazan y existen en ese idioma. */
export function gremiosDeServicio(servicioId: string, lng: Locale): Gremio[] {
  return GREMIOS.filter((g) => g.servicios.includes(servicioId) && rutaGremio(g, lng));
}

export const ETIQUETAS_GREMIO: Record<Locale, {
  sectores: string; sin: string; teSirve: string;
}> = {
  es: { sectores: 'Para tu sector', sin: 'Hoy', teSirve: 'Lo que te sirve' },
  ca: { sectores: 'Per al teu sector', sin: 'Avui', teSirve: 'El que et serveix' },
  en: { sectores: 'For your trade', sin: 'Today', teSirve: 'What helps' },
};
