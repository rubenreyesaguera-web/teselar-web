// Las paginas de pueblo (ADR-126, W3 y W3b; plan de paginas, fase 4): Lloret de Mar, Blanes y Tossa de Mar, en es, ca y en.
// Contenido propio de cada una (PRD 6), para que no sean «paginas puerta»: la cifra de su escaneo (los negocios de cita previa
// con 30 resenas o mas, sin web propia ni reserva en su ficha: Ruben, 18/12, la A) y lo que dice el Idescat de su pueblo
// (Lloret, los hoteles; Blanes, los campings; Tossa, mas plazas que vecinos). Nunca el nombre de un negocio: lo comprueba
// `pueblos.test.ts` contra las huellas de los nombres del escaneo (Ruben, 18/12, la B).
//
// Textos aprobados por Ruben el 18/12 sobre un borrador de Claude (distancia A sin coche ni moto; las dos escenas, C; «otros
// 88», A; el parrafo de idiomas igual en las tres, A). Fuentes: escaneo propio del 18/12/2026 (metodo de los docs 19 y 21 de
// la boveda) e Idescat, «El municipi en xifres» (https://www.idescat.cat/emex/?id=170950, 170237 y 172023), consultado el 18/12.
import type { Locale } from '../i18n/dictionaries';

export interface TextosPueblo {
  /** Nombre del pueblo, para el pie, las migas y el titular. */
  nombre: string;
  titulo: string;
  entradilla: string;
  /** Para la etiqueta `description`: 158 caracteres como mucho. */
  descripcion: string;
  comoTitulo: string;
  /** Lo que se ve hoy en el pueblo: la cifra del escaneo y la del Idescat, cada una en su parrafo. */
  como: [string, string];
  fuente: string;
  cierre: string;
}

export interface Pueblo {
  id: string;
  slug: string;
  /** Coordenadas del centro del pueblo (para `Place`/`areaServed` y para la fase 5, que mide a 15 km de Lloret). */
  geo: { lat: number; lon: number };
  /** El escaneo del 18/12: los negocios de cita previa con 30 resenas o mas y, de ellos, sin web propia ni reserva en la ficha. */
  escaneo: { fecha: string; conResenas: number; sinWebNiReserva: number };
  textos: Record<Locale, TextosPueblo>;
}

export const FECHA_ESCANEO = '2026-12-18';
export const FAMILIA_PUEBLOS: Record<Locale, string> = { es: 'zona', ca: 'zona', en: 'area' };

export const PUEBLOS: Pueblo[] = [
  {
    id: 'lloret', slug: 'lloret-de-mar', geo: { lat: 41.6996, lon: 2.8456 },
    escaneo: { fecha: FECHA_ESCANEO, conResenas: 89, sinWebNiReserva: 44 },
    textos: {
      es: {
        nombre: 'Lloret de Mar',
        titulo: 'Teselar en Lloret de Mar',
        entradilla: 'Vivo en Lloret. Si tu negocio está aquí, el diagnóstico gratuito puede ser en tu local: voy andando.',
        descripcion: 'Programa de citas, web e IA para negocios de Lloret de Mar. De los 89 negocios de cita previa con 30 reseñas o más, 44 no tienen web ni reserva online.',
        comoTitulo: '¿Cómo se pide hora hoy en un negocio de Lloret?',
        como: [
          'He mirado en Google Maps las peluquerías, barberías, centros de estética y de uñas, fisioterapeutas y podólogos de Lloret. De los 89 que tienen 30 reseñas o más, 44 no tienen web propia ni forma de reservar desde su ficha de Google. Para coger hora hay que llamar o escribir, y esperar a que alguien conteste.',
          'Y en Lloret mucho cliente no es de aquí: hay 124 hoteles con 29.756 plazas, y casi cuatro de cada diez vecinos tienen nacionalidad extranjera. El que busca hora desde el hotel, a las once de la noche o en otro idioma, tiene a otros 88 en la misma lista.',
        ],
        fuente: 'Lo he contado yo en Google Maps, ficha a ficha, el 18 de diciembre de 2026; un perfil de Instagram no cuenta como web. Hoteles y población: Idescat, 2025.',
        cierre: '¿Te puede reservar hora el que te busca desde el hotel a las once de la noche?',
      },
      ca: {
        nombre: 'Lloret de Mar',
        titulo: 'Teselar a Lloret de Mar',
        entradilla: 'Visc a Lloret. Si el teu negoci és aquí, el diagnòstic gratuït pot ser al teu local: hi vaig a peu.',
        descripcion: 'Programa de cites, web i IA per a negocis de Lloret de Mar. Dels 89 negocis de cita prèvia amb 30 ressenyes o més, 44 no tenen web ni reserva en línia.',
        comoTitulo: 'Com es demana hora avui en un negoci de Lloret?',
        como: [
          'He mirat a Google Maps les perruqueries, barberies, centres d’estètica i d’ungles, fisioterapeutes i podòlegs de Lloret. Dels 89 que tenen 30 ressenyes o més, 44 no tenen web pròpia ni manera de reservar des de la seva fitxa de Google. Per agafar hora cal trucar o escriure, i esperar que algú contesti.',
          'I a Lloret molts clients no són d’aquí: hi ha 124 hotels amb 29.756 places, i gairebé quatre de cada deu veïns tenen nacionalitat estrangera. Qui busca hora des de l’hotel, a les onze de la nit o en un altre idioma, en té 88 més a la mateixa llista.',
        ],
        fuente: 'Ho he comptat jo a Google Maps, fitxa a fitxa, el 18 de desembre de 2026; un perfil d’Instagram no compta com a web. Hotels i població: Idescat, 2025.',
        cierre: 'Et pot reservar hora qui et busca des de l’hotel a les onze de la nit?',
      },
      en: {
        nombre: 'Lloret de Mar',
        titulo: 'Teselar in Lloret de Mar',
        entradilla: 'I live in Lloret. If your business is here, the free diagnosis can take place at your premises: I walk over.',
        descripcion: 'Booking software, websites and AI for businesses in Lloret de Mar. Of 89 appointment-based businesses with 30+ reviews, 44 have no website or online booking.',
        comoTitulo: 'How do you book an appointment with a business in Lloret today?',
        como: [
          'I looked up Lloret’s hair salons, barbers, beauty and nail salons, physiotherapists and podiatrists on Google Maps. Of the 89 with 30 reviews or more, 44 have no website of their own and no way to book from their Google profile. To get an appointment you have to call or message, and wait for someone to answer.',
          'And in Lloret many customers aren’t from here: there are 124 hotels with 29,756 beds, and almost four in ten residents hold a foreign nationality. Someone looking for an appointment from their hotel, at eleven at night or in another language, has 88 others on the same list.',
        ],
        fuente: 'I counted them myself on Google Maps, one listing at a time, on 18 December 2026; an Instagram profile doesn’t count as a website. Hotels and population: Idescat, 2025.',
        cierre: 'Can someone looking for you from their hotel at eleven at night book an appointment?',
      },
    },
  },
  {
    id: 'blanes', slug: 'blanes', geo: { lat: 41.6741, lon: 2.7924 },
    escaneo: { fecha: FECHA_ESCANEO, conResenas: 89, sinWebNiReserva: 48 },
    textos: {
      es: {
        nombre: 'Blanes',
        titulo: 'Teselar en Blanes',
        entradilla: 'Trabajo desde Lloret, a menos de media hora de Blanes. El diagnóstico gratuito puede ser en tu local.',
        descripcion: 'Programa de citas, web e IA para negocios de Blanes. De los 89 negocios de cita previa con 30 reseñas o más, 48 no tienen web ni reserva online.',
        comoTitulo: '¿Cómo se pide hora hoy en un negocio de Blanes?',
        como: [
          'He mirado en Google Maps las peluquerías, barberías, centros de estética y de uñas, fisioterapeutas y podólogos de Blanes. De los 89 que tienen 30 reseñas o más, 48 no tienen web propia ni forma de reservar desde su ficha de Google: más de la mitad. Para coger hora hay que llamar o escribir.',
          'Blanes tiene más plazas de camping que de hotel: 10.242 en sus 11 campings, frente a 3.650 en hotel. En verano, el que llega para una semana y quiere cortarse el pelo busca en el móvil, y no siempre puede llamar.',
        ],
        fuente: 'Lo he contado yo en Google Maps, ficha a ficha, el 18 de diciembre de 2026; un perfil de Instagram no cuenta como web. Campings y hoteles: Idescat, 2025.',
        cierre: '¿Qué pasa en agosto con el que te escribe mientras atiendes?',
      },
      ca: {
        nombre: 'Blanes',
        titulo: 'Teselar a Blanes',
        entradilla: 'Treballo des de Lloret, a menys de mitja hora de Blanes. El diagnòstic gratuït pot ser al teu local.',
        descripcion: 'Programa de cites, web i IA per a negocis de Blanes. Dels 89 negocis de cita prèvia amb 30 ressenyes o més, 48 no tenen web ni reserva en línia.',
        comoTitulo: 'Com es demana hora avui en un negoci de Blanes?',
        como: [
          'He mirat a Google Maps les perruqueries, barberies, centres d’estètica i d’ungles, fisioterapeutes i podòlegs de Blanes. Dels 89 que tenen 30 ressenyes o més, 48 no tenen web pròpia ni manera de reservar des de la seva fitxa de Google: més de la meitat. Per agafar hora cal trucar o escriure.',
          'Blanes té més places de càmping que d’hotel: 10.242 als seus 11 càmpings, davant de 3.650 en hotel. A l’estiu, qui arriba per una setmana i vol tallar-se els cabells busca al mòbil, i no sempre pot trucar.',
        ],
        fuente: 'Ho he comptat jo a Google Maps, fitxa a fitxa, el 18 de desembre de 2026; un perfil d’Instagram no compta com a web. Càmpings i hotels: Idescat, 2025.',
        cierre: 'Què passa a l’agost amb qui t’escriu mentre atens?',
      },
      en: {
        nombre: 'Blanes',
        titulo: 'Teselar in Blanes',
        entradilla: 'I work from Lloret, less than half an hour from Blanes. The free diagnosis can take place at your premises.',
        descripcion: 'Booking software, websites and AI for businesses in Blanes. Of 89 appointment-based businesses with 30+ reviews, 48 have no website or online booking.',
        comoTitulo: 'How do you book an appointment with a business in Blanes today?',
        como: [
          'I looked up Blanes’s hair salons, barbers, beauty and nail salons, physiotherapists and podiatrists on Google Maps. Of the 89 with 30 reviews or more, 48 have no website of their own and no way to book from their Google profile: more than half. To get an appointment you have to call or message.',
          'Blanes has more campsite places than hotel beds: 10,242 across its 11 campsites, against 3,650 in hotels. In summer, someone here for a week who wants a haircut searches on their phone, and can’t always call.',
        ],
        fuente: 'I counted them myself on Google Maps, one listing at a time, on 18 December 2026; an Instagram profile doesn’t count as a website. Campsites and hotels: Idescat, 2025.',
        cierre: 'What happens in August with the customer who messages you while you’re with someone?',
      },
    },
  },
  {
    id: 'tossa', slug: 'tossa-de-mar', geo: { lat: 41.7196, lon: 2.9322 },
    escaneo: { fecha: FECHA_ESCANEO, conResenas: 10, sinWebNiReserva: 6 },
    textos: {
      es: {
        nombre: 'Tossa de Mar',
        titulo: 'Teselar en Tossa de Mar',
        entradilla: 'Trabajo desde Lloret, a menos de media hora de Tossa. El diagnóstico gratuito puede ser en tu local.',
        descripcion: 'Programa de citas, web e IA para negocios de Tossa de Mar. De los 10 negocios de cita previa con 30 reseñas o más, 6 no tienen web ni reserva online.',
        comoTitulo: '¿Cómo se pide hora hoy en un negocio de Tossa?',
        como: [
          'En Tossa hay pocos negocios de cita previa en Google Maps: he contado 16 entre peluquerías, estética, uñas, fisioterapia y podología. De los 10 con 30 reseñas o más, 6 no tienen web propia ni forma de reservar desde su ficha de Google.',
          'Tossa tiene 6.426 vecinos y más del doble de plazas para dormir: 7.562 en hotel y 6.741 en camping. En temporada, buena parte de quien busca hora no es de aquí.',
        ],
        fuente: 'Lo he contado yo en Google Maps, ficha a ficha, el 18 de diciembre de 2026; un perfil de Instagram no cuenta como web. Población y alojamientos: Idescat, 2025 y 2026.',
        cierre: '¿Cuántos clientes de fuera te escriben en temporada sin que les puedas contestar?',
      },
      ca: {
        nombre: 'Tossa de Mar',
        titulo: 'Teselar a Tossa de Mar',
        entradilla: 'Treballo des de Lloret, a menys de mitja hora de Tossa. El diagnòstic gratuït pot ser al teu local.',
        descripcion: 'Programa de cites, web i IA per a negocis de Tossa de Mar. Dels 10 negocis de cita prèvia amb 30 ressenyes o més, 6 no tenen web ni reserva en línia.',
        comoTitulo: 'Com es demana hora avui en un negoci de Tossa?',
        como: [
          'A Tossa hi ha pocs negocis de cita prèvia a Google Maps: n’he comptat 16 entre perruqueries, estètica, ungles, fisioteràpia i podologia. Dels 10 amb 30 ressenyes o més, 6 no tenen web pròpia ni manera de reservar des de la seva fitxa de Google.',
          'Tossa té 6.426 veïns i més del doble de places per dormir: 7.562 en hotel i 6.741 en càmping. En temporada, bona part de qui busca hora no és d’aquí.',
        ],
        fuente: 'Ho he comptat jo a Google Maps, fitxa a fitxa, el 18 de desembre de 2026; un perfil d’Instagram no compta com a web. Població i allotjaments: Idescat, 2025 i 2026.',
        cierre: 'Quants clients de fora t’escriuen en temporada sense que els puguis contestar?',
      },
      en: {
        nombre: 'Tossa de Mar',
        titulo: 'Teselar in Tossa de Mar',
        entradilla: 'I work from Lloret, less than half an hour from Tossa. The free diagnosis can take place at your premises.',
        descripcion: 'Booking software, websites and AI for businesses in Tossa de Mar. Of 10 appointment-based businesses with 30+ reviews, 6 have no website or online booking.',
        comoTitulo: 'How do you book an appointment with a business in Tossa today?',
        como: [
          'There are few appointment-based businesses in Tossa on Google Maps: I counted 16 across hair, beauty, nails, physiotherapy and podiatry. Of the 10 with 30 reviews or more, 6 have no website of their own and no way to book from their Google profile.',
          'Tossa has 6,426 residents and more than twice as many places to sleep: 7,562 in hotels and 6,741 at campsites. In season, a good share of the people looking for an appointment aren’t from here.',
        ],
        fuente: 'I counted them myself on Google Maps, one listing at a time, on 18 December 2026; an Instagram profile doesn’t count as a website. Population and accommodation: Idescat, 2025 and 2026.',
        cierre: 'How many visitors message you in season without getting an answer?',
      },
    },
  },
];

/** Lo que se repite en las tres paginas: los titulos de sus apartados y el parrafo de idiomas (Ruben, 18/12: igual en las tres). */
export const ETIQUETAS_PUEBLO: Record<Locale, {
  zona: string; hace: (pueblo: string) => string; idiomasTitulo: string; idiomas: string; sectores: string; servicios: string;
}> = {
  es: {
    zona: 'Zona',
    hace: (p) => `Lo que hago para los negocios de ${p}`,
    idiomasTitulo: 'En tu idioma y en el de tus clientes',
    idiomas: 'Te atiendo en castellano, en catalán o en inglés. La página de citas que ven tus clientes va en castellano, catalán e inglés; la web, en castellano y catalán, y cada idioma más se suma por 90€ + IVA.',
    sectores: 'Por sector', servicios: 'Lo que más se pide',
  },
  ca: {
    zona: 'Zona',
    hace: (p) => `El que faig per als negocis de ${p}`,
    idiomasTitulo: 'En el teu idioma i en el dels teus clients',
    idiomas: 'T’atenc en castellà, en català o en anglès. La pàgina de cites que veuen els teus clients és en castellà, català i anglès; la web, en castellà i català, i cada idioma més se suma per 90€ + IVA.',
    sectores: 'Per sector', servicios: 'El que més es demana',
  },
  en: {
    zona: 'Area',
    hace: (p) => `What I do for businesses in ${p}`,
    idiomasTitulo: 'In your language and your customers’',
    idiomas: 'I work with you in Spanish, Catalan or English. The booking page your customers see is in Spanish, Catalan and English; the website is in Spanish and Catalan, and each extra language is 90€ + VAT.',
    sectores: 'By trade', servicios: 'Most requested',
  },
};

/** Los servicios que enlaza cada pagina de pueblo, ademas de los gremios: los de quien coge citas (el escaneo) y la IA. */
export const SERVICIOS_PUEBLO = ['citas', 'web-esencial', 'ia'];

/** La linea de precio propia de la pagina de pueblo, si la tiene (ensayo del 18/12: «a medida, tras la auditoria» alejaba a
 *  un negocio de cita previa; Ruben, la C: el asistente de la q4 del catalogo, con su precio cerrado; «TesS», sin nombre). */
export const PRECIO_PUEBLO: Record<string, Record<Locale, string>> = {
  // Ensayo del glosario (18/12): «690€ · a medida, tras la auditoria + IVA» y «60€ — 150€ / mes + IVA» no se entendian.
  automatizaciones: {
    es: 'Cada automatización sencilla, 690€ + IVA; la que va a medida, tras la auditoría.',
    ca: 'Cada automatització senzilla, 690€ + IVA; la que va a mida, després de l’auditoria.',
    en: 'Each simple automation, 690€ + VAT; custom ones, after the audit.',
  },
  mantenimiento: {
    es: 'Plan Básico, 60€/mes; Plan Plus, 150€/mes. Sin permanencia, + IVA.',
    ca: 'Pla Bàsic, 60€/mes; Pla Plus, 150€/mes. Sense permanència, + IVA.',
    en: 'Basic plan, 60€/month; Plus plan, 150€/month. No lock-in, + VAT.',
  },
  // Segunda pasada del ensayo (18/12): siete de nueve no sabian que cambia entre las dos versiones; Ruben, la B (literal de la q10).
  citas: {
    es: 'Sin WhatsApp: tu cliente reserva en tu página de citas y el recordatorio le llega por correo, 150€ + 29€/mes. Con WhatsApp: además, un asistente contesta tu WhatsApp y reserva por ti, 450€ + 59€/mes. Sin permanencia, + IVA.',
    ca: 'Sense WhatsApp: el teu client reserva a la teva pàgina de cites i el recordatori li arriba per correu, 150€ + 29€/mes. Amb WhatsApp: a més, un assistent contesta el teu WhatsApp i reserva per tu, 450€ + 59€/mes. Sense permanència, + IVA.',
    en: 'Without WhatsApp: your customer books on your booking page and the reminder arrives by email, 150€ + 29€/month. With WhatsApp: on top of that, an assistant answers your WhatsApp and books for you, 450€ + 59€/month. No lock-in, + VAT.',
  },
  ia: {
    es: 'Un asistente como el chat de esta web, que contesta en el idioma de quien le escribe: 990€ + 49€/mes + IVA.',
    ca: 'Un assistent com el xat d’aquesta web, que contesta en l’idioma de qui li escriu: 990€ + 49€/mes + IVA.',
    en: 'An assistant like the chat on this website, answering in whatever language people write in: 990€ + 49€/month + VAT.',
  },
};

export const rutaPueblo = (p: Pueblo, lng: Locale) => `/${lng}/${FAMILIA_PUEBLOS[lng]}/${p.slug}`;

export function puebloPorSlug(lng: Locale, familia: string, slug: string): Pueblo | undefined {
  if (familia !== FAMILIA_PUEBLOS[lng]) return undefined;
  return PUEBLOS.find((p) => p.slug === slug);
}
