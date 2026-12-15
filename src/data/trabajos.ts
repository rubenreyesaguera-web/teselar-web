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
  id: 'reservas' | 'demo' | 'asistente';
  /** Clave del servicio en `dictionaries[lng].services` al que lleva (02 = s9, 08 = s8, 09 = s4). */
  servicio: 's9' | 's8' | 's4';
  imagen: (lng: Locale) => string;
  textos: Record<Locale, { linea: string; alt: string; enlace: string }>;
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
        linea: 'Contesta qui entra en aquesta web a qualsevol hora, amb els meus preus. El que no sap, et diu que m’ho preguntis a mi.',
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
