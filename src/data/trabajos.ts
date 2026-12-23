// «Trabajos reales» de la portada (ADR-126, W5 y su addenda del 15/12): tres trabajos que funcionan hoy, con capturas de
// verdad hechas el 15/12 (la pagina de reservas de Teselar, la demo de gestion y una conversacion real con TesS) y la
// linea de cada uno aprobada por Ruben ese dia. El resumen del correo se quito (lo que ya hacen Muse o ChatGPT le quitaba
// valor al 09) y el hueco de Argen no se pinta hasta tener su caso con permiso de su duena.
//
// `href` lleva a la pagina de su servicio (tramo 4); la demo, a la demo.
import type { Locale } from '../i18n/dictionaries';
import { SERVICIOS, rutaServicio } from './servicios';

const aServicio = (id: string) => (lng: Locale) => rutaServicio(SERVICIOS.find((s) => s.id === id)!, lng);

export interface Trabajo {
  id: 'reservas' | 'demo' | 'asistente' | 'argen' | 'peluqueria';
  /** Clave del servicio en `dictionaries[lng].services` al que lleva (02 = s9, 08 = s8, 09 = s4). */
  servicio: 's9' | 's8' | 's4' | 's5';
  imagen: (lng: Locale) => string;
  /** `linea2`, segundo parrafo si lo hay; `nota`, lo que hay que saber antes de pulsar el enlace. */
  textos: Record<Locale, { linea: string; linea2?: string; alt: string; enlace: string; nota?: string }>;
  href: (lng: Locale) => string;
}

export const ANCHO_CAPTURA = 720;
export const ALTO_CAPTURA = 775;

export const TITULO_TRABAJOS: Record<Locale, string> = {
  es: 'Trabajos reales',
  ca: 'Treballs reals',
  en: 'Real work',
};

export const TRABAJOS: Trabajo[] = [
  {
    id: 'reservas',
    servicio: 's9',
    imagen: (lng) => `/trabajos/reservas-${lng}.webp`,
    href: aServicio('citas'),
    textos: {
      es: {
        linea: 'Es mi propia agenda. La charla conmigo se reserva aquí, a cualquier hora, sin llamarme.',
        alt: 'Página de reservas de Teselar: la charla gratuita de 30 minutos, los días de la semana y las horas libres',
        enlace: 'Citas que se reservan solas',
      },
      ca: {
        linea: 'És la meva pròpia agenda. La xerrada amb mi es reserva aquí, a qualsevol hora, sense trucar-me.',
        alt: 'Pàgina de reserves de Teselar: la xerrada gratuïta de 30 minuts, els dies de la setmana i les hores lliures',
        enlace: 'Cites que es reserven soles',
      },
      en: {
        linea: 'It’s my own booking page. A call with me is booked here, at any time, without phoning me.',
        alt: 'Teselar booking page: the free 30-minute intro call, the days of the week and the free time slots',
        enlace: 'Appointments that book themselves',
      },
    },
  },
  {
    id: 'demo',
    servicio: 's8',
    imagen: (lng) => `/trabajos/demo-${lng}.webp`,
    href: (lng) => `/${lng}/demo`,
    textos: {
      es: {
        linea: 'Elige tu sector y mira cómo sería tu martes: los avisos, los técnicos y las facturas en un solo sitio.',
        alt: 'Demo de un programa de gestión para una empresa de instalaciones: avisos urgentes, contratos de mantenimiento y a qué técnico va cada uno',
        enlace: 'Pruébalo con tu empresa',
      },
      ca: {
        linea: 'Tria el teu sector i mira com seria el teu dimarts: els avisos, els tècnics i les factures en un sol lloc.',
        alt: 'Demo d’un programa de gestió per a una empresa d’instal·lacions: avisos urgents, contractes de manteniment i a quin tècnic va cadascun',
        enlace: 'Prova-ho amb la teva empresa',
      },
      en: {
        linea: 'Pick your trade and see what your Tuesday would look like: call-outs, technicians and invoices in one place.',
        alt: 'Demo of management software for an installation company: urgent call-outs, maintenance contracts and which technician takes each one',
        enlace: 'Try it with your business',
      },
    },
  },
  {
    id: 'asistente',
    servicio: 's4',
    imagen: (lng) => `/trabajos/asistente-${lng}.webp`,
    href: aServicio('ia'),
    textos: {
      es: {
        linea: 'Contesta a quien entra en esta web a cualquier hora, con mis precios. Lo que no sabe, te dice que me lo preguntes a mí.',
        alt: 'Conversación con TesS, el asistente de esta web: una empresa de instalaciones de Blanes pregunta qué se le puede ofrecer',
        enlace: 'IA en tu empresa',
      },
      ca: {
        linea: 'Contesta qui entra a aquesta web a qualsevol hora, amb els meus preus. El que no sap, et diu que m’ho preguntis a mi.',
        alt: 'Conversa amb TesS, l’assistent d’aquesta web: una empresa d’instal·lacions de Blanes pregunta què se li pot oferir',
        enlace: 'IA a la teva empresa',
      },
      en: {
        linea: 'It answers whoever visits this website, at any hour, with my prices. What it doesn’t know, it tells you to ask me.',
        alt: 'Conversation with TesS, this website’s assistant: an installation company in Blanes asks what it can be offered',
        enlace: 'AI in your business',
      },
    },
  },
];

// Trabajos que salen en la pagina de su servicio y NO en la portada (Ruben, 22/12: el titular se esta midiendo). La web de Argen,
// con su texto aprobado ese dia; no dice que es de la familia porque no recomienda nada: cuando este el caso con la frase de su
// duena, si se dice (ADR-126, addenda del 22/12). Imagen: su web publica en 3D (`bocetos/2026-12-22_argen-y-pelu-web`).
export const TRABAJOS_DE_PAGINA: Trabajo[] = [
  {
    id: 'argen',
    servicio: 's5',
    imagen: (lng) => `/trabajos/argen-${lng}.webp`,
    href: (lng) => ({ es: 'https://argenenergias.es/', ca: 'https://argenenergias.es/index-ca.html', en: 'https://argenenergias.es/index-en.html' })[lng],
    textos: {
      es: {
        linea: 'Cuando Argen Energías llama a una empresa que le ha pedido un estudio, ya sabe a qué se dedica, más o menos cuánto paga de luz y si le va mejor por la mañana o por la tarde. Se lo ha preguntado su web, que lo deja todo apuntado.',
        linea2: 'La hice para que la encuentren en Google y en ChatGPT, y para que quien entre pida el estudio en vez de mirar y marcharse.',
        alt: 'La web de Argen Energías en el ordenador y, delante, en el móvil, la primera pregunta del formulario: ¿tienes una empresa o eres particular?',
        enlace: 'Ver la web de Argen',
      },
      ca: {
        linea: 'Quan Argen Energías truca a una empresa que li ha demanat un estudi, ja sap a què es dedica, més o menys quant paga de llum i si li va millor al matí o a la tarda. L’hi ha preguntat la seva web, que ho deixa tot apuntat.',
        linea2: 'La vaig fer perquè la trobin a Google i a ChatGPT, i perquè qui hi entri demani l’estudi en comptes de mirar i marxar.',
        alt: 'La web d’Argen Energías a l’ordinador i, al davant, al mòbil, la primera pregunta del formulari: teniu una empresa o sou particular?',
        enlace: 'Veure la web d’Argen',
      },
      en: {
        linea: 'When Argen Energías calls a business that has asked for a review, they already know what it does, roughly how much it pays for electricity and whether mornings or afternoons suit it better. Their website has already asked, and it saves every answer.',
        linea2: 'I built it so that people find it on Google and ChatGPT, and so that whoever visits asks for the review instead of looking around and leaving.',
        alt: 'The Argen Energías website on a computer and, in front, on a phone, the first question of its form: do you have a business or are you a household?',
        enlace: 'See the Argen website',
      },
    },
  },
  // La Tijera Verde, la peluqueria de demostracion (Ruben, 22 y 23/12), en «Programa de citas» en lugar de la agenda de Ruben, que
  // sigue en la portada. Texto en castellano aprobado el 22/12 (la frase del aviso, el 23/12); sus servicios se llaman aqui como en la demostracion. El precio y las
  // agendas que dice al acabar son los de esta pagina: si cambian, tambien `teselar-citas/src/lib/reserva/demo.ts`.
  {
    id: 'peluqueria',
    servicio: 's9',
    imagen: (lng) => `/trabajos/peluqueria-${lng}.webp`,
    href: (lng) => `https://reservas.teselarsoftware.es/${lng}/la-tijera-verde?o=web`,
    textos: {
      es: {
        linea: 'Es lunes y la peluquería está cerrada. Una clienta entra en su página, elige corte y peinado, ve que Nora tiene un hueco el jueves a las once y lo reserva. La peluquera recibe el aviso y lo ve en su agenda. No ha contestado ni un mensaje.',
        linea2: 'El recordatorio sale solo, por correo, el día antes. La peluquería es inventada, pero el programa ya funciona: es el mismo con el que se reserva la charla conmigo.',
        alt: 'En el móvil, la página de reservas de una peluquería de prueba, cerrada, con el corte elegido; detrás, la agenda de Nora con la cita del jueves a las once',
        enlace: 'Reserva una cita de prueba',
        nota: 'No te pide ningún dato y no se manda ningún correo.',
      },
      ca: {
        linea: 'És dilluns i la perruqueria està tancada. Una clienta entra a la seva pàgina, tria tall i pentinat, veu que la Nora té un forat dijous a les onze i el reserva. La perruquera rep l’avís i ho veu a la seva agenda. No ha contestat ni un missatge.',
        linea2: 'El recordatori surt sol, per correu, el dia abans. La perruqueria és inventada, però el programa ja funciona: és el mateix amb què es reserva la xerrada amb mi.',
        alt: 'Al mòbil, la pàgina de reserves d’una perruqueria de prova, tancada, amb el tall triat; al darrere, l’agenda de la Nora amb la cita de dijous a les onze',
        enlace: 'Reserva una cita de prova',
        nota: 'No et demana cap dada i no s’envia cap correu.',
      },
      en: {
        linea: 'It’s Monday and the salon is closed. A client opens its booking page, picks a haircut and a blow-dry, sees that Nora is free on Thursday at eleven and books it. The hairdresser gets a notification and sees it in her calendar. She hasn’t answered a single message.',
        linea2: 'The reminder goes out by itself, by email, the day before. The salon is made up, but the program already works: it’s the same one you use to book a call with me.',
        alt: 'On a phone, the booking page of a practice hair salon, closed, with a haircut selected; behind it, Nora’s calendar with Thursday’s eleven o’clock appointment',
        enlace: 'Book a test appointment',
        nota: 'It doesn’t ask for any of your details and no email is sent.',
      },
    },
  },
];
