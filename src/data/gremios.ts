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
import type { Parte, Sector } from './demo';

type ClaveFaq = Servicio['faqs'][number];

export interface TextosGremio {
  /** Nombre corto, para el pie, las migas y los enlaces desde los servicios. */
  nombre: string;
  /** El titular: el problema del gremio en sus palabras. */
  titulo: string;
  entradilla: string;
  /** La linea y el texto alternativo de su captura de la demo, si el gremio tiene la suya (`Gremio.demo`). */
  demo?: { linea: string; alt: string };
  /** Un PDF de ejemplo bajo el recuadro «Con…» (reformas, 16/12): el texto del enlace y su archivo en `public/`. */
  pdfEjemplo?: { texto: string; href: string };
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
  /** Si el trabajo es la demo, su sector ya elegido, con su captura propia (16/12, reformas: la general es de instalaciones). */
  demo?: { sector: Sector; lleva: Parte[] };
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
            a: 'La apuntas tú en el mismo programa: la cita ocupa su hueco y nadie puede reservar encima. Si te deja su correo, el recordatorio le llega igual. Y si no mira el correo, con la versión con WhatsApp le llega por ahí.',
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
            a: 'L’apuntes tu al mateix programa: la cita ocupa el seu forat i ningú no hi pot reservar al damunt. Si et deixa el correu, el recordatori li arriba igual. I si no mira el correu, amb la versió amb WhatsApp li arriba per allà.',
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
            a: 'You add her yourself in the same system: the appointment takes its slot and nobody can book over it. If she gives you her email, she gets the reminder too. And if she doesn’t check her email, with the WhatsApp version she gets it there.',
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
          con: 'El aviso entra con su dirección y se lo asignas a un técnico, que lo ve en el móvil. Allí apunta las horas, el material y las fotos, y el cliente firma el parte en la pantalla; si en el sótano no hay cobertura, se guarda y se envía al salir. Ficha desde la obra, no desde el taller. Y si eliges también facturas y cobros, la factura sale del parte, sin volver a escribir nada.',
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
          con: 'L’avís entra amb la seva adreça i l’assignes a un tècnic, que el veu al mòbil. Allà apunta les hores, el material i les fotos, i el client signa el part a la pantalla; si al soterrani no hi ha cobertura, es desa i s’envia en sortir. Fitxa des de l’obra, no des del taller. I si tries també factures i cobraments, la factura surt del part, sense tornar a escriure res.',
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
  {
    // Fase 3 (16/12). Sin material propio: la investigacion del doc 41 de la boveda (aprobada por Ruben el 16/12). El
    // presupuesto que se hace de noche y no sale: Paco (331 presupuestos en 2024, 230 sin «ni las gracias»; la visita, el
    // desplazamiento, el parquimetro, la tienda y los numeros), Kamil (181, «no sale ni un tercio»; de noche, segun el
    // periodista) y Gabriel («las horas dedicadas a presupuestar»). Lo que se promete esta en el catalogo: «Presupuesto en
    // PDF desde un formulario» y los recordatorios (automatizaciones: los dos, una sola de 690€, porque trabajan
    // sobre la misma hoja; Ruben, 16/12), y la obra con la pieza de tecnicos de la gestion. La visita y la medicion no.
    // Textos decididos con Ruben el 16/12 (titular C, ejemplo con el aviso, entradilla B, preguntas A, detalles en bloque).
    // Tras el ensayo (16/12): la demo con reformas ya elegido (B), fuera «como lo llevan los instaladores» (B), el 15 % dicho
    // en el precio (A) y los precios de sus partidas desde una hoja, con el limite del programa (C; sencilla segun ADR-121).
    // Tras la segunda: hoja de Google y formulario desde un enlace, con el Excel volcado a la hoja (Ruben); el mantenimiento
    // de las automatizaciones en su precio (A, y que sin el nadie las vigila); el aviso sigue por correo (A). Tras la tercera:
    // lo que da el mantenimiento y sin permanencia (B); la partida a mano y el IVA del 10 o del 21 % a eleccion (A, Ruben).
    // Tras la cuarta: «en cuanto tengas los numeros» y los dias del aviso a su gusto; «¿Y por que no una app?» (B); y el
    // presupuesto y su aviso, una sola automatizacion de 690€ (B): la misma hoja, y lo contestado se marca a mano en ella.
    // Las piezas de la gestion con su nombre del catalogo y, entre parentesis, lo que son en una obra (C). Y el envio por
    // WhatsApp o correo desde el movil (B), «¿Y si el cliente pide cambios?» (B) y el PDF de ejemplo para descargar (B).
    // Tras la quinta: la entradilla sin «al acabar la visita», el IVA «del presupuesto» y, frente a la app, que sin el
    // mantenimiento sigue funcionando (B). Tras la sexta: fuera «los dos trabajan sobre la misma hoja» y «vale una cuenta
    // gratuita» de Google. Tras la septima: «la visita, la tienda y los numeros» en el «Con» (salia en tres pasadas).
    // Tras la octava: «Sin el, la automatizacion sigue funcionando» (el «la» no tenia a quien referirse).
    id: 'reformas', idiomas: ['es', 'ca'],
    slug: { es: 'reformas', ca: 'reformes' },
    servicios: ['automatizaciones', 'gestion', 'auditoria'], faqs: ['q20'], trabajo: 'demo', demo: { sector: 'ref', lleva: ['cli', 'tec', 'fac'] },
    textos: {
      es: {
        nombre: 'Reformas',
        titulo: 'Haces el presupuesto de noche, al volver de la obra, y el cliente no te contesta ni para decirte que no.',
        entradilla: 'El presupuesto, hecho en el móvil y enviado en PDF en cuanto tienes los números. Y un aviso cuando un cliente lleva días sin contestar, para que no se te quede ninguno olvidado. Cuando sale la obra, cada una con su ficha: quién va, cuántas horas, qué material y las fotos.',
        descripcion: 'Para reformistas y empresas de reformas: el presupuesto en PDF desde el móvil al acabar la visita, un aviso si no contesta y cada obra con su ficha.',
        pdfEjemplo: { texto: 'Mira un presupuesto de ejemplo (PDF)', href: '/pdfs/presupuesto-ejemplo-es.pdf' },
        ejemplo: {
          etiquetaCon: 'Con tu automatización',
          sin: 'Vas a ver la cocina: el desplazamiento, el parquímetro y dos horas con el cliente contándote lo que quiere. Por la tarde, a la tienda a mirar precios. Y por la noche, al volver de la obra, te sientas a pasarlo todo a limpio. Lo envías y no vuelves a saber nada.',
          con: 'Al acabar la visita, eliges en el móvil las partidas y pones las medidas; los precios salen de tu lista y el presupuesto, en PDF con tus datos, queda listo en tu móvil en cuanto tengas los números: lo mandas por WhatsApp o por correo, como siempre. Si a los tres días, o los que tú digas, no ha contestado, te llega un aviso para llamarle cuando aún lo tiene fresco. La visita, la tienda y los números los sigues haciendo tú; lo que te ahorras es pasarlo a limpio de noche.',
        },
        enlaces: ['Presupuesto en PDF desde el móvil y aviso si el cliente no contesta', 'Programa para llevar cada obra: operarios, horas, material y fotos', 'Auditoría: cuántas horas se te van en presupuestos'],
        preguntas: [
          {
            q: '¿El aviso le escribe al cliente?',
            a: 'No. Te llega a ti, por correo: «Hace tres días que enviaste el presupuesto de la cocina y no ha contestado». Si le llamas o no, lo decides tú. Cuando el cliente contesta, lo marcas en la hoja y deja de avisarte.',
          },
          {
            q: 'Trabajo solo, sin operarios. ¿Me sirve?',
            a: 'Sí. El presupuesto y el aviso son para ti. La ficha de cada obra es para quien tiene gente a la que repartir el trabajo; si no la tienes, no la necesitas.',
          },
          {
            q: '¿Puedo tener mis precios ya cargados?',
            a: 'Sí. Tus partidas y tus precios van en una hoja de Google, a tu nombre (vale una cuenta gratuita), que cambias tú cuando quieras. El formulario se abre en el móvil desde un enlace, sin instalar nada: eliges la partida, pones la cantidad y el precio sale de la hoja. Si algo no está en la lista, lo escribes a mano con su precio, y el IVA del presupuesto lo eliges tú: el 10 % o el 21 %. Si hoy los tienes en un Excel, te los paso yo a la hoja. A partir de ahí los cambias en ella, porque la automatización no ve el Excel. Si tus precios están dentro de un programa, lo miramos en la auditoría.',
          },
          {
            q: '¿Y si el cliente pide cambios?',
            a: 'Abres el presupuesto desde el enlace que te llega al enviarlo, cambias lo que haga falta y sale un PDF nuevo con su número de versión. No vuelves a empezar.',
          },
          {
            // Lo que se dice de la ficha es del programa de gestion (s8, f5); el presupuesto es un formulario de Google, que se abre desde un enlace
            q: '¿Y si en la obra no hay cobertura?',
            a: 'La ficha de cada obra funciona igual en el móvil: guarda lo que apuntas y lo envía cuando vuelve la señal. El presupuesto sí necesita conexión.',
          },
          {
            q: '¿Y por qué no una app de presupuestos?',
            a: 'Puedes, y las hay buenas. La diferencia es que una app se paga cada mes mientras la uses, y eres tú quien se adapta a cómo está hecha. Esto es tuyo: va en tu cuenta de Google, con tus partidas y tu forma de presupuestar, y no pagas por usarlo: si un día dejas el mantenimiento, sigue funcionando; si dejas de pagar una app, te quedas sin ella.',
          },
        ],
        cierre: '¿Cuántos presupuestos del último mes siguen sin respuesta?',
        demo: {
          linea: 'Así se vería tu día con el programa: dónde está cada equipo, el presupuesto que lleva cinco días sin respuesta y qué falta por facturar.',
          alt: 'Demo de un programa de gestión para una empresa de reformas: dónde trabaja hoy cada equipo, uno en una obra de Lloret y otro en Blanes, con lo que toca a cada hora',
        },
        precios: { automatizaciones: '690€ + IVA, el presupuesto en PDF con su aviso. Los 3 primeros meses de mantenimiento, incluidos; después, un solo Plan Básico de 60€/mes para todo lo que tengas conmigo, si lo quieres. Sin él, la automatización sigue funcionando, pero nadie la vigila: si un día falla, te enteras cuando la necesitas. Con él, la vigilo yo y arreglo lo que falle, sin permanencia.',
          gestion: 'Hasta nueve procesos, combinados como quieras. En una reforma, por ejemplo: obras y proyectos (horas, materiales y extras firmados de cada obra), fichajes, y facturas y cobros (las de cada fase). 5.900€ con tres; cada uno más, unos 1.670€; los nueve, 15.930€, + IVA. El primer año de mantenimiento, incluido; después, uno solo de 60€/mes para todo lo que te monte.',
        },
      },
      ca: {
        nombre: 'Reformes',
        titulo: 'Fas el pressupost de nit, en tornar de l’obra, i el client no et contesta ni per dir-te que no.',
        entradilla: 'El pressupost, fet amb el mòbil i enviat en PDF tan bon punt tens els números. I un avís quan un client fa dies que no contesta, perquè no t’oblidis de cap. Quan surt l’obra, cadascuna amb la seva fitxa: qui hi va, quantes hores, quin material i les fotos.',
        descripcion: 'Per a reformistes i empreses de reformes: el pressupost en PDF des del mòbil en acabar la visita, un avís si no contesta i cada obra amb la seva fitxa.',
        pdfEjemplo: { texto: 'Mira un pressupost d’exemple (PDF)', href: '/pdfs/presupuesto-ejemplo-ca.pdf' },
        ejemplo: {
          etiquetaCon: 'Amb la teva automatització',
          sin: 'Vas a veure la cuina: el desplaçament, el parquímetre i dues hores amb el client explicant-te què vol. A la tarda, a la botiga a mirar preus. I a la nit, en tornar de l’obra, t’asseus a passar-ho tot en net. L’envies i no en tornes a saber res.',
          con: 'En acabar la visita, tries al mòbil les partides i hi poses les mides; els preus surten de la teva llista i el pressupost, en PDF amb les teves dades, queda a punt al teu mòbil tan bon punt tinguis els números: l’envies per WhatsApp o per correu, com sempre. Si al cap de tres dies, o dels que tu diguis, no ha contestat, t’arriba un avís per trucar-li quan encara ho té fresc. La visita, la botiga i els números els continues fent tu; el que t’estalvies és passar-ho en net de nit.',
        },
        enlaces: ['Pressupost en PDF des del mòbil i avís si el client no contesta', 'Programa per portar cada obra: operaris, hores, material i fotos', 'Auditoria: quantes hores se te’n van en pressupostos'],
        preguntas: [
          {
            q: 'L’avís li escriu al client?',
            a: 'No. T’arriba a tu, per correu: «Fa tres dies que vas enviar el pressupost de la cuina i no ha contestat». Si li truques o no, ho decideixes tu. Quan el client contesta, ho marques al full i deixa d’avisar-te.',
          },
          {
            q: 'Treballo sol, sense operaris. Em serveix?',
            a: 'Sí. El pressupost i l’avís són per a tu. La fitxa de cada obra és per a qui té gent a qui repartir la feina; si no en tens, no la necessites.',
          },
          {
            q: 'Puc tenir els meus preus ja carregats?',
            a: 'Sí. Les teves partides i els teus preus van en un full de Google, al teu nom (val un compte gratuït), que canvies tu quan vulguis. El formulari s’obre al mòbil des d’un enllaç, sense instal·lar res: tries la partida, hi poses la quantitat i el preu surt del full. Si alguna cosa no és a la llista, l’escrius a mà amb el seu preu, i l’IVA del pressupost el tries tu: el 10 % o el 21 %. Si avui els tens en un Excel, te’ls passo jo al full. A partir d’aquí els canvies en ell, perquè l’automatització no veu l’Excel. Si els teus preus són dins d’un programa, ho mirem a l’auditoria.',
          },
          {
            q: 'I si el client demana canvis?',
            a: 'Obres el pressupost des de l’enllaç que t’arriba en enviar-lo, canvies el que calgui i surt un PDF nou amb el seu número de versió. No tornes a començar.',
          },
          {
            q: 'I si a l’obra no hi ha cobertura?',
            a: 'La fitxa de cada obra funciona igual al mòbil: guarda el que apuntes i ho envia quan torna el senyal. El pressupost sí que necessita connexió.',
          },
          {
            q: 'I per què no una app de pressupostos?',
            a: 'Pots, i n’hi ha de bones. La diferència és que una app es paga cada mes mentre la facis servir, i ets tu qui s’adapta a com està feta. Això és teu: va al teu compte de Google, amb les teves partides i la teva manera de pressupostar, i no pagues per fer-ho servir: si un dia deixes el manteniment, continua funcionant; si deixes de pagar una app, et quedes sense.',
          },
        ],
        cierre: 'Quants pressupostos de l’últim mes encara no tenen resposta?',
        demo: {
          linea: 'Així es veuria el teu dia amb el programa: on és cada equip, el pressupost que fa cinc dies que no té resposta i què falta per facturar.',
          alt: 'Demo d’un programa de gestió per a una empresa de reformes: on treballa avui cada equip, un en una obra de Lloret i l’altre a Blanes, amb el que toca a cada hora',
        },
        precios: { automatizaciones: '690€ + IVA, el pressupost en PDF amb el seu avís. Els 3 primers mesos de manteniment, inclosos; després, un sol Pla Bàsic de 60€/mes per a tot el que tinguis amb mi, si el vols. Sense ell, l’automatització continua funcionant, però ningú no la vigila: si un dia falla, te n’assabentes quan la necessites. Amb ell, la vigilo jo i arreglo el que falli, sense permanència.',
          gestion: 'Fins a nou processos, combinats com vulguis. En una reforma, per exemple: obres i projectes (hores, materials i extres signats de cada obra), fitxatges, i factures i cobraments (les de cada fase). 5.900€ amb tres; cadascun de més, uns 1.670€; tots nou, 15.930€, + IVA. El primer any de manteniment, inclòs; després, un de sol de 60€/mes per a tot el que et munti.',
        },
      },
    },
  },
  {
    // Fase 3 (16/12). La investigacion del doc 41 (aprobada por Ruben el 16/12, con foco en sus temas 1 y 2): la oficina que
    // quita tiempo de reparar (el amigo de Ruben con taller, doc 32: «el tiempo que se le va ahi no lo esta reparando»; un
    // dueno de taller en Forocoches, 10-12 horas diarias) y las revisiones sin seguimiento (el amigo de Ruben; la lectura de
    // Ruben: la revision antes de la ITV que se va a otro taller por no tener hueco). Lo que se promete esta en el catalogo:
    // los recordatorios (automatizaciones, 690€; solo por fecha, Ruben) y, como paso siguiente, la orden de trabajo y la
    // factura que sale de ella (tecnicos y avisos, y facturacion). Textos decididos con Ruben el 16/12 (titular A con
    // «los presupuestos y las facturas», ejemplo C de la automatizacion con «o los dias que tu digas», entradilla A, preguntas
    // C, detalles en bloque). Tras la primera pasada del ensayo: los recambios con aviso (A); las fechas de revision sacadas
    // del Excel cuando se puede (C); «¿Tengo que coger las tres piezas?», con la pieza mas un formulario (A, idea de Ruben,
    // para todo el catalogo: addenda del 16/12 del ADR-121); «¿Y por que no un programa de cuota?», diciendo cuando no
    // compensa (C); el ejemplo, igual (A). Tras la segunda: la pregunta de las piezas, un camino por frase con su total; las
    // revisiones «e ITV»; el listado de otro programa si deja exportarlo (Ruben: «es darle a un boton»); Verifactu en la pieza.
    // Tras la tercera: el formulario sin total, «690 €, con un 15 % menos» (B); «las ITV que se acercan» (la ITV no la hace el taller).
    // Tras la cuarta: «las dos, 10.915 €» y la fecha de la ITV, «que ves en la pegatina cuando entra».
    // El 31/12 (Ruben): por procesos (ADR-134), y la web no manda a nadie a un programa de fuera, como mucho a una automatizacion;
    // eso se dice en la charla. Sustituye a la C de «¿Y por que no un programa de cuota?» y a la de las piezas mas un formulario.
    id: 'talleres', idiomas: ['es', 'ca'],
    slug: { es: 'talleres-mecanicos', ca: 'tallers-mecanics' },
    servicios: ['automatizaciones', 'gestion', 'auditoria'], faqs: ['q20'], trabajo: 'demo', demo: { sector: 'tal', lleva: ['cli', 'fac', 'mat'] },
    textos: {
      es: {
        nombre: 'Talleres mecánicos',
        titulo: 'Abriste el taller para arreglar coches, y los presupuestos y las facturas te los acabas llevando a casa.',
        entradilla: 'Empieza por lo que más clientes te hace perder: un aviso de las revisiones que tocan y de las ITV que se acercan, para llamar tú antes de que busquen otro taller. Y cuando quieras quitarte la oficina de encima, el programa: cada coche con su orden de trabajo, y el presupuesto y la factura salen de ella, sin pasarlos a limpio por la noche.',
        descripcion: 'Para talleres mecánicos: aviso de las revisiones e ITV que tocan, para llamar antes que otro taller, y presupuestos y facturas que salen de la orden.',
        ejemplo: {
          etiquetaCon: 'Con tu automatización',
          sin: 'Lunes. Llama un cliente de toda la vida: tiene la ITV el jueves y necesita la revisión antes. Tienes el taller lleno hasta la semana que viene, le dices que no llegas y se la hace otro taller. En tu Excel ya ponía que le tocaba hace un mes, pero ese Excel no lo mira nadie.',
          con: 'Cada coche tiene en tu hoja la fecha de su próxima revisión y la de su ITV, que ves en la pegatina cuando entra. Un mes antes, o los días que tú digas, te llega un correo con los que tocan esa semana, y llamas al cliente cuando aún tienes hueco para dárselo. Cuando viene, apuntas la fecha de la siguiente y ya está.',
        },
        enlaces: ['Aviso de las revisiones que tocan y de las ITV que se acercan', 'Programa para talleres: órdenes de trabajo, presupuestos y facturas', 'Auditoría: cuántas horas se te van en la oficina'],
        preguntas: [
          {
            q: 'Lo llevo todo en un Excel. ¿Me sirve?',
            a: 'Sí. Te paso los coches a una hoja de Google a tu nombre (vale una cuenta gratuita). Si en tu Excel está la última vez que vino cada coche, te pongo yo la próxima revisión a un año, o a lo que tú digas; los que no la tengan, se la apuntas cuando entren. A partir de ahí apuntas en la hoja, porque la automatización no ve el Excel. Si los tienes en otro programa, me vale un listado sacado de él; si es en papel, se apuntan según entren.',
          },
          {
            q: '¿El aviso le llega al cliente?',
            a: 'No, te llega a ti, por correo. Llamas tú, que es lo que un cliente de toda la vida espera de su taller.',
          },
          {
            q: '¿Y si el coche llega antes a los kilómetros que a la fecha?',
            a: 'El aviso va por fecha. Los kilómetros no los sabes hasta que el coche entra; si el cliente te cuenta que hace muchos, adelantas tú la fecha en la hoja.',
          },
          {
            q: 'Solo quiero quitarme los presupuestos y las facturas. ¿Tengo que coger el programa entero?',
            a: 'Si lo que te llevas a casa son los presupuestos, empieza por una automatización: apuntas las horas y las piezas en un formulario y te sale el presupuesto en PDF. 690 € + IVA. Si además quieres que la factura salga de la orden de trabajo, sin volver a escribirla, eso ya es el programa, con los procesos que tú elijas, hasta nueve. Por ejemplo, trabajos y partes, facturas y cobros, y stock y pedidos: 5.900 € + IVA.',
          },
          {
            q: '¿Y por qué no un programa de talleres de cuota?',
            a: 'Porque esos se pagan cada mes, muchas veces por usuario, y eres tú quien se adapta a cómo están hechos. Este se hace a tu forma de trabajar y es tuyo, con su código, cuando lo has pagado. No pagas por usuario: solo la base de datos, unos 22 € al mes, directamente y a tu nombre. Y si un programa entero es más de lo que necesitas, empieza por una automatización: 690 € + IVA.',
          },
        ],
        cierre: '¿Cuántas noches de este mes has acabado con presupuestos y facturas?',
        demo: {
          linea: 'Así se vería tu día con el programa: el presupuesto que espera respuesta, las revisiones que tocan y las facturas de los coches que entregaste ayer.',
          alt: 'Demo de un programa de gestión para un taller mecánico: un presupuesto de embrague esperando respuesta y la revisión anual que le toca a un coche',
        },
        precios: {
          automatizaciones: '690€ + IVA. Los 3 primeros meses de mantenimiento, incluidos; después, un solo Plan Básico de 60€/mes para todo lo que tengas conmigo, si lo quieres. Sin él, la automatización sigue funcionando, pero nadie la vigila: si un día falla, te enteras cuando la necesitas. Con él, la vigilo yo y arreglo lo que falle, sin permanencia.',
          gestion: 'Hasta nueve procesos, combinados como quieras. En un taller, por ejemplo: trabajos y partes (la orden de cada coche, con horas y piezas), facturas y cobros, y stock y pedidos (los recambios, con aviso antes de que se acaben). 5.900€ con tres; cada uno más, unos 1.670€; los nueve, 15.930€, + IVA. El primer año de mantenimiento, incluido; después, uno solo de 60€/mes para todo lo que te monte.',
        },
      },
      ca: {
        nombre: 'Tallers mecànics',
        titulo: 'Vas obrir el taller per arreglar cotxes, i els pressupostos i les factures te’ls acabes emportant a casa.',
        entradilla: 'Comença pel que més clients et fa perdre: un avís de les revisions que toquen i de les ITV que s’acosten, per trucar tu abans que busquin un altre taller. I quan et vulguis treure l’oficina de sobre, el programa: cada cotxe amb la seva ordre de treball, i el pressupost i la factura en surten, sense passar-los en net a la nit.',
        descripcion: 'Per a tallers mecànics: avís de les revisions i ITV que toquen, per trucar abans que un altre taller, i pressupostos i factures que surten de l’ordre.',
        ejemplo: {
          etiquetaCon: 'Amb la teva automatització',
          sin: 'Dilluns. Truca un client de tota la vida: té la ITV dijous i necessita la revisió abans. Tens el taller ple fins a la setmana que ve, li dius que no hi arribes i la hi fa un altre taller. Al teu Excel ja posava que li tocava fa un mes, però aquell Excel no el mira ningú.',
          con: 'Cada cotxe té al teu full la data de la seva pròxima revisió i la de la seva ITV, que veus a l’adhesiu quan entra. Un mes abans, o els dies que tu diguis, t’arriba un correu amb els que toquen aquella setmana, i truques al client quan encara tens forat per donar-l’hi. Quan ve, apuntes la data de la següent i ja està.',
        },
        enlaces: ['Avís de les revisions que toquen i de les ITV que s’acosten', 'Programa per a tallers: ordres de treball, pressupostos i factures', 'Auditoria: quantes hores se te’n van a l’oficina'],
        preguntas: [
          {
            q: 'Ho porto tot en un Excel. Em serveix?',
            a: 'Sí. Et passo els cotxes a un full de Google al teu nom (val un compte gratuït). Si al teu Excel hi ha l’última vegada que va venir cada cotxe, et poso jo la pròxima revisió a un any, o al que tu diguis; els que no la tinguin, l’hi apuntes quan entrin. A partir d’aquí apuntes al full, perquè l’automatització no veu l’Excel. Si els tens en un altre programa, em serveix un llistat tret d’ell; si és en paper, s’apunten a mesura que entren.',
          },
          {
            q: 'L’avís li arriba al client?',
            a: 'No, t’arriba a tu, per correu. Truques tu, que és el que un client de tota la vida espera del seu taller.',
          },
          {
            q: 'I si el cotxe arriba abans als quilòmetres que a la data?',
            a: 'L’avís va per data. Els quilòmetres no els saps fins que el cotxe entra; si el client t’explica que en fa molts, avances tu la data al full.',
          },
          {
            q: 'Només vull treure’m de sobre els pressupostos i les factures. He d’agafar el programa sencer?',
            a: 'Si el que t’emportes a casa són els pressupostos, comença per una automatització: apuntes les hores i les peces en un formulari i et surt el pressupost en PDF. 690 € + IVA. Si a més vols que la factura surti de l’ordre de treball, sense tornar-la a escriure, això ja és el programa, amb els processos que tu triïs, fins a nou. Per exemple, feines i parts, factures i cobraments, i estoc i comandes: 5.900 € + IVA.',
          },
          {
            q: 'I per què no un programa de tallers de quota?',
            a: 'Perquè aquells es paguen cada mes, sovint per usuari, i ets tu qui s’adapta a com estan fets. Aquest es fa a la teva manera de treballar i és teu, amb el seu codi, quan l’has pagat. No pagues per usuari: només la base de dades, uns 22 € al mes, directament i al teu nom. I si un programa sencer és més del que necessites, comença per una automatització: 690 € + IVA.',
          },
        ],
        cierre: 'Quantes nits d’aquest mes has acabat amb pressupostos i factures?',
        demo: {
          linea: 'Així es veuria el teu dia amb el programa: el pressupost que espera resposta, les revisions que toquen i les factures dels cotxes que vas entregar ahir.',
          alt: 'Demo d’un programa de gestió per a un taller mecànic: un pressupost d’embragatge esperant resposta i la revisió anual que li toca a un cotxe',
        },
        precios: {
          automatizaciones: '690€ + IVA. Els 3 primers mesos de manteniment, inclosos; després, un sol Pla Bàsic de 60€/mes per a tot el que tinguis amb mi, si el vols. Sense ell, l’automatització continua funcionant, però ningú no la vigila: si un dia falla, te n’assabentes quan la necessites. Amb ell, la vigilo jo i arreglo el que falli, sense permanència.',
          gestion: 'Fins a nou processos, combinats com vulguis. En un taller, per exemple: feines i parts (l’ordre de cada cotxe, amb hores i peces), factures i cobraments, i estoc i comandes (els recanvis, amb avís abans que s’acabin). 5.900€ amb tres; cadascun de més, uns 1.670€; tots nou, 15.930€, + IVA. El primer any de manteniment, inclòs; després, un de sol de 60€/mes per a tot el que et munti.',
        },
      },
    },
  },
  {
    // Fase 3 (16/12). La investigacion del doc 41 (aprobada por Ruben con sus tres prioridades: los portales sin duplicar
    // trabajo, los idiomas y el posicionamiento). Hechos: las webs que dan sus programas a dos agencias de Lloret, 8-16 s en el
    // movil y en seis lenguas (ADR-121, 11/11 y 16/12); una agencia de Lloret pidio siete idiomas (doc 32); y la ayuda oficial
    // de cada programa y portal sobre como se publica (el codigo ILC de Idealista, la Apikey de Fotocasa; Witei sin pasarelas
    // nuevas con Idealista desde 2022). Producto decidido ese dia (ADR-121): castellano y catalan y cuatro idiomas mas a elegir,
    // la traduccion comprobada con un segundo traductor, las fichas traducidas por la web si el programa no las trae, y los
    // portales «si tiene conexion con cada uno». Textos decididos con Ruben el 16/12 (titular C, ejemplo, entradilla C,
    // preguntas: las tres, con la traduccion profesional «la aportas tu o, si me encargo yo, va aparte»; detalles en bloque).
    // Tras la primera pasada del ensayo (A, en bloque): los portales empezando por «si ya publica, sigue igual», Kyero, el
    // ucraniano, las fichas cuidadas a mano, «antes de darla por terminada», el mantenimiento despues y el precio del asistente.
    // Y los contactos de la web, a su programa si lo permite o por correo (C). Sin panel ni estado «Reservado» de momento
    // (Ruben: se mira si sale en el ensayo; la propuesta a la agencia de Lloret del 6/05 si lo llevaba). Tras la segunda (A):
    // «segundo traductor automatico», sin «sin auditoria», el dominio y el alojamiento a su nombre e Inmovilla como ejemplo.
    // Y que Google no castiga la traduccion por ser automatica (C; normas contra el spam y guia multilingue de Google, 17/12).
    // Los pisos, de su programa o de su propio panel, al mismo precio (C, ADR-121, 17/12): fuera el enlace a la Web Completa y
    // la pregunta «¿Y si no tengo programa de gestion?» (a Kyero si; a Idealista y Fotocasa, sin prometer). Y lo que cuesta el
    // alojamiento (Hostinger Single a su nombre, ~101 €/año con IVA al renovar) y el dominio (doc 42; Ruben, 17/12: la A),
    // como recomendacion: puede comprar el dominio por su cuenta o elegir otro proveedor (Ruben, 17/12). Tras la cuarta pasada:
    // Habitaclia, «unos 22€ al año los cuatro primeros» y «busca casa» en vez de «busca piso» (vende tambien villas).
    id: 'inmobiliarias', idiomas: ['es', 'ca', 'en'],
    slug: { es: 'inmobiliarias', ca: 'immobiliaries', en: 'real-estate-agencies' },
    servicios: ['web-inmobiliaria', 'ia'], faqs: ['q16'],
    textos: {
      es: {
        nombre: 'Inmobiliarias',
        titulo: 'Un comprador holandés busca casa en Lloret, en su idioma, y Google le enseña la web de otra agencia.',
        entradilla: 'Para que te encuentren a ti, y no solo te vean en un portal al lado de todas las demás: una web tuya, rápida y en los idiomas de tus compradores, que se alimenta sola de tu programa o, si no tienes, de tu propio panel. Subes cada inmueble una vez y sale en tu web; y si tu programa ya publica en los portales, lo sigue haciendo, sin duplicar nada.',
        descripcion: 'Web para inmobiliarias de la Costa Brava: rápida, en los idiomas de tus compradores y conectada al programa que ya usas, sin duplicar anuncios.',
        ejemplo: {
          etiquetaCon: 'Con tu web',
          sin: 'Un comprador holandés busca casa en Lloret desde el móvil, en holandés. Google le enseña los portales y la web de otra agencia. Si llega a la tuya, la ficha está en castellano y las fotos tardan ocho segundos en salir. No espera.',
          con: 'Tu web está en castellano, catalán y los cuatro idiomas que elijas, y cada inmueble tiene su página en cada uno: si tu programa no trae la traducción, la web la hace sola. Así Google puede enseñarla a quien busca en holandés. Los inmuebles salen del programa que ya usas: subes uno, cambias el precio o lo vendes, y la web se actualiza sola. Y antes de darla por terminada, te enseño cuánto tarda en cargar en el móvil.',
        },
        enlaces: ['Web inmobiliaria conectada a tu programa, en los idiomas de tus compradores', 'Asistente que contesta en su idioma a quien pregunta por una casa'],
        preguntas: [
          {
            q: '¿Y mis anuncios en Idealista, Fotocasa, Habitaclia o Kyero?',
            a: 'Si tu programa ya publica en un portal, sigue igual: no tocamos nada. Lo que miro antes de la propuesta es que tenga conexión con todos los que usas, porque no todos los programas la tienen con todos (cada portal da su clave: en Idealista, un código que te pasa tu comercial). Programas como Inmovilla dejan conectar una web externa; con el tuyo lo compruebo. Si con alguno no puede, te lo digo antes de empezar.',
          },
          {
            q: '¿En qué idiomas puede estar?',
            a: 'En castellano y catalán, y cuatro más que eliges tú: inglés, francés, alemán, ruso, ucraniano, holandés… Cada idioma más, 150 €. La traducción es con IA y se comprueba con un segundo traductor automático; las fichas que quieras cuidar a mano, las traduces en tu programa y la web usa las tuyas. Google no castiga que sea automática, sino las webs llenas de páginas que no aportan nada; aquí cada inmueble tiene su página entera en cada idioma, como pide Google. Si quieres una traducción profesional, o la aportas tú o, si me encargo yo, va aparte.',
          },
          {
            q: '¿Y si no tengo programa de gestión?',
            a: 'Entonces los inmuebles los subes tú en tu propio panel, con fotos y su estado: disponible, reservado o vendido. Mismo precio. A Kyero los manda sola cada noche; a Idealista, Fotocasa y Habitaclia, lo miramos con ellos, porque depende de que te den su clave.',
          },
          {
            q: '¿Y los contactos que me llegan por la web?',
            a: 'Si tu programa lo permite, entran en él, junto a los de los portales, y los tienes todos en un sitio. Si no, te llegan por correo al momento. Las visitas las sigues apuntando en tu programa, como ahora.',
          },
          {
            q: '¿Me vas a poner el primero en Google?',
            a: 'No te lo puedo prometer, ni yo ni nadie que te diga la verdad. Lo que sí hago: cada inmueble con su página en cada idioma, una web que carga rápido en el móvil y textos hechos para tus zonas de la Costa Brava. Eso ayuda a que Google te enseñe; el resto depende de cuánto se mueva tu competencia.',
          },
        ],
        cierre: '¿En cuántos idiomas puede leer hoy tu web un comprador de fuera?',
        precios: {
          'web-inmobiliaria': '2.990€ + IVA, con castellano, catalán y cuatro idiomas más a tu elección; cada idioma más, 150€. Los 3 primeros meses de mantenimiento, incluidos; después, un solo Plan Básico de 60€/mes para todo lo que tengas conmigo, si lo quieres. Sin él sigue funcionando. El alojamiento y el dominio van a tu nombre. Te recomiendo Hostinger (no me llevo comisión): el alojamiento, unos 87€ con IVA por los cuatro primeros años y, después, unos 100€ al año; el dominio, unos 12-21€ al año. Si prefieres otro proveedor, o ya tienes tu dominio, también vale.',
          ia: '990€ + IVA y 49€/mes, con la IA incluida. Pruébalo: es TesS, en la esquina de la pantalla.',
        },
      },
      ca: {
        nombre: 'Immobiliàries',
        titulo: 'Un comprador holandès busca casa a Lloret, en el seu idioma, i Google li ensenya la web d’una altra agència.',
        entradilla: 'Perquè et trobin a tu, i no només et vegin en un portal al costat de totes les altres: una web teva, ràpida i en els idiomes dels teus compradors, que s’alimenta sola del teu programa o, si no en tens, del teu propi panell. Puges cada immoble una vegada i surt a la teva web; i si el teu programa ja publica als portals, ho continua fent, sense duplicar res.',
        descripcion: 'Web per a immobiliàries de la Costa Brava: ràpida, en els idiomes dels teus compradors i connectada al programa que ja fas servir, sense duplicar anuncis.',
        ejemplo: {
          etiquetaCon: 'Amb la teva web',
          sin: 'Un comprador holandès busca casa a Lloret des del mòbil, en neerlandès. Google li ensenya els portals i la web d’una altra agència. Si arriba a la teva, la fitxa és en castellà i les fotos triguen vuit segons a sortir. No s’espera.',
          con: 'La teva web és en castellà, català i els quatre idiomes que triïs, i cada immoble té la seva pàgina en cadascun: si el teu programa no porta la traducció, la web la fa sola. Així Google la pot ensenyar a qui busca en neerlandès. Els immobles surten del programa que ja fas servir: en puges un, canvies el preu o el vens, i la web s’actualitza sola. I abans de donar-la per acabada, t’ensenyo quant triga a carregar al mòbil.',
        },
        enlaces: ['Web immobiliària connectada al teu programa, en els idiomes dels teus compradors', 'Assistent que respon en el seu idioma a qui pregunta per una casa'],
        preguntas: [
          {
            q: 'I els meus anuncis a Idealista, Fotocasa, Habitaclia o Kyero?',
            a: 'Si el teu programa ja publica en un portal, continua igual: no toquem res. El que miro abans de la proposta és que tingui connexió amb tots els que fas servir, perquè no tots els programes la tenen amb tots (cada portal dona la seva clau: a Idealista, un codi que et passa el teu comercial). Programes com Inmovilla deixen connectar una web externa; amb el teu ho comprovo. Si amb algun no pot, t’ho dic abans de començar.',
          },
          {
            q: 'En quins idiomes pot estar?',
            a: 'En castellà i català, i quatre més que tries tu: anglès, francès, alemany, rus, ucraïnès, neerlandès… Cada idioma més, 150 €. La traducció és amb IA i es comprova amb un segon traductor automàtic; les fitxes que vulguis cuidar a mà, les tradueixes al teu programa i la web fa servir les teves. Google no castiga que sigui automàtica, sinó les webs plenes de pàgines que no aporten res; aquí cada immoble té la seva pàgina sencera en cada idioma, com demana Google. Si vols una traducció professional, o l’aportes tu o, si me n’encarrego jo, va a part.',
          },
          {
            q: 'I si no tinc programa de gestió?',
            a: 'Aleshores els immobles els puges tu al teu propi panell, amb fotos i el seu estat: disponible, reservat o venut. Mateix preu. A Kyero els envia sola cada nit; a Idealista, Fotocasa i Habitaclia, ho mirem amb ells, perquè depèn que et donin la seva clau.',
          },
          {
            q: 'I els contactes que m’arriben per la web?',
            a: 'Si el teu programa ho permet, hi entren, juntament amb els dels portals, i els tens tots en un lloc. Si no, t’arriben per correu al moment. Les visites les continues apuntant al teu programa, com ara.',
          },
          {
            q: 'Em posaràs el primer a Google?',
            a: 'No t’ho puc prometre, ni jo ni ningú que et digui la veritat. El que sí que faig: cada immoble amb la seva pàgina en cada idioma, una web que carrega de pressa al mòbil i textos fets per a les teves zones de la Costa Brava. Això ajuda que Google t’ensenyi; la resta depèn de quant es mogui la teva competència.',
          },
        ],
        cierre: 'En quants idiomes pot llegir avui la teva web un comprador de fora?',
        precios: {
          'web-inmobiliaria': '2.990€ + IVA, amb castellà, català i quatre idiomes més a la teva tria; cada idioma més, 150€. Els 3 primers mesos de manteniment, inclosos; després, un sol Pla Bàsic de 60€/mes per a tot el que tinguis amb mi, si el vols. Sense ell continua funcionant. L’allotjament i el domini van al teu nom. Et recomano Hostinger (no m’emporto comissió): l’allotjament, uns 87€ amb IVA pels quatre primers anys i, després, uns 100€ l’any; el domini, uns 12-21€ l’any. Si prefereixes un altre proveïdor, o ja tens el teu domini, també serveix.',
          ia: '990€ + IVA i 49€/mes, amb la IA inclosa. Prova-ho: és TesS, a la cantonada de la pantalla.',
        },
      },
      en: {
        nombre: 'Real estate agencies',
        titulo: 'A Dutch buyer looks for a home in Lloret, in their own language, and Google shows them another agency’s website.',
        entradilla: 'So that buyers find you, and don’t just see you on a portal next to everyone else: a website of your own, fast and in your buyers’ languages, fed automatically by your program or, if you don’t have one, by your own panel. You upload a property once and it appears on your website; and if your program already publishes to the portals, it keeps doing so, with nothing duplicated.',
        descripcion: 'Website for Costa Brava real estate agencies: fast, in your buyers’ languages and connected to the program you already use, with no duplicate listings.',
        ejemplo: {
          etiquetaCon: 'With your website',
          sin: 'A Dutch buyer looks for a home in Lloret on their phone, in Dutch. Google shows them the portals and another agency’s website. If they reach yours, the listing is in Spanish and the photos take eight seconds to appear. They don’t wait.',
          con: 'Your website is in Spanish, Catalan and the four languages you choose, and every property has its own page in each one: if your program doesn’t provide the translation, the website does it automatically. That way Google can show it to someone searching in Dutch. Properties come from the program you already use: add one, change the price or mark it sold, and the website updates itself. And before we call it finished, I show you how long it takes to load on a phone.',
        },
        enlaces: ['Real estate website connected to your program, in your buyers’ languages', 'Assistant that answers in their language when someone asks about a property'],
        preguntas: [
          {
            q: 'What about my listings on Idealista, Fotocasa, Habitaclia or Kyero?',
            a: 'If your program already publishes to a portal, nothing changes: we don’t touch it. What I check before the proposal is that it’s connected to all the ones you use, because not every program is connected to every portal (each portal gives its own key: on Idealista, a code your account manager sends you). Programs such as Inmovilla allow an external website to connect; I check it with yours. If it can’t connect to one, I tell you before we start.',
          },
          {
            q: 'Which languages can it be in?',
            a: 'Spanish and Catalan, plus four more of your choice: English, French, German, Russian, Ukrainian, Dutch… Each extra language, €150. Translation is done with AI and checked with a second automatic translator; the listings you want to take care of by hand, you translate in your program and the website uses yours. Google doesn’t penalise translation for being automatic, but websites full of pages that add nothing; here every property has its full page in each language, as Google asks. If you want a professional translation, either you provide it or, if I handle it, it’s charged separately.',
          },
          {
            q: 'What if I don’t have management software?',
            a: 'Then you upload the properties yourself in your own panel, with photos and their status: available, reserved or sold. Same price. It sends them to Kyero automatically every night; for Idealista, Fotocasa and Habitaclia, we look into it with them, because it depends on them giving you their key.',
          },
          {
            q: 'What about the enquiries that come through the website?',
            a: 'If your program allows it, they go into it, together with the ones from the portals, so you have them all in one place. If not, they reach you by email straight away. You keep recording viewings in your program, as you do now.',
          },
          {
            q: 'Will you put me first on Google?',
            a: 'I can’t promise that, and neither can anyone who’s being honest with you. What I do: every property with its own page in each language, a website that loads fast on a phone, and copy written for your areas of the Costa Brava. That helps Google show you; the rest depends on how active your competition is.',
          },
        ],
        cierre: 'In how many languages can a foreign buyer read your website today?',
        precios: {
          'web-inmobiliaria': '2,990€ + VAT, with Spanish, Catalan and four more languages of your choice; each extra language, 150€. The first 3 months of maintenance included; after that, a single 60€/month Basic Plan for everything you have with me, if you want it. Without it, it keeps working. Hosting and domain are in your name. I recommend Hostinger (I don’t get a commission): hosting, about 87€ including VAT for the first four years and then about 100€ a year; the domain, about 12-21€ a year. If you prefer another provider, or already have your domain, that works too.',
          ia: '990€ + VAT and 49€/month, AI included. Try it: it’s TesS, in the corner of the screen.',
        },
      },
    },
  },
  {
    // Fase 3 (17/12). La investigacion del doc 41 (sin ninguna voz de gestor: casi todo de quien vende programas a gestorias y un
    // estudio de Legalitas), aprobada por Ruben con el cierre del trimestre y la «calidad» de los papeles en el centro («fotos
    // porque los clientes no escanean, papeles y tickets arrugados»). El 303 trimestral, del 1 al 20 de abril, julio y octubre
    // (instrucciones de la AEAT). Lo que se promete: una automatizacion de 690€ (subida y recordatorios al cliente, juntos), y la
    // lectura de facturas con IA como paso siguiente, tras la auditoria y revisada por una persona. Los recordatorios salen del
    // correo de la gestoria (Workspace, Microsoft 365 o Resend; doc 41). Textos decididos con Ruben el 17/12 (titular C, ejemplo,
    // entradilla, preguntas C con la de los datos «aun mas hipotetica», detalles en bloque). Tras la primera pasada (A):
    // «presentar» el trimestre (no «cerrar»: ya esta cerrado), Google Drive u OneDrive, «y lo que le pidas» y «sin el sigue
    // funcionando». Y «¿Se conecta con mi programa de contabilidad?» (C; doc 41: a3innuva y Holded por API, Contasol por ficheros;
    // con IA ya no son los 690 €; el MCP, solo si hay API y sin nombrarlo). Tras la segunda: los clientes los da de alta la
    // gestoria (sin tratar datos) o Ruben (con el anexo de encargado), a su eleccion (mezcla de Ruben); permiso solo para enviar;
    // el idioma del recordatorio; la auditoria como «que haria la IA»; y el mismo precio con 40 clientes o 400. Tras la
    // tercera: «el dia 1, y otra vez los dias que tu digas» y «los papeles y el formulario» en su cuenta.
    id: 'gestorias', idiomas: ['es', 'ca'],
    slug: { es: 'gestorias', ca: 'gestories' },
    servicios: ['automatizaciones', 'ia', 'auditoria'], faqs: ['q19'],
    textos: {
      es: {
        nombre: 'Gestorías',
        titulo: 'Quedan dos días para presentar el trimestre, y las facturas que faltan te llegan en fotos por WhatsApp, torcidas y con el ticket arrugado.',
        entradilla: 'Que los papeles te lleguen ordenados y no tengas que perseguir a nadie: cada cliente sube sus facturas y lo que le pidas desde su enlace, y al que no lo ha hecho le llega un recordatorio desde tu correo. Y si quieres que la IA lea las facturas, saque los datos y te avise de las fotos que no se leen, lo vemos en la auditoría; siempre lo revisa una persona de tu despacho antes de que cuente.',
        descripcion: 'Para gestorías y asesorías: tus clientes suben sus facturas desde un enlace y les llega un recordatorio si no lo hacen. Sin perseguir a nadie en el cierre.',
        ejemplo: {
          etiquetaCon: 'Con tu automatización',
          sin: 'Día 18. Quedan dos días para el 303 y te faltan los papeles de muchos de tus clientes. Llamas, escribes por WhatsApp, y lo que llega son fotos torcidas de tickets arrugados, mezcladas en el chat con todo lo demás. Esa noche las pasas a mano.',
          con: 'Cada cliente tiene su enlace para subir las facturas y lo que le pidas desde el móvil, y van solas a su carpeta del trimestre, en tu Google Drive o tu OneDrive. El día 1, y otra vez los días que tú digas, los que no han mandado nada reciben un recordatorio con su enlace, desde tu correo y con tu texto; los que ya lo han hecho, ni se enteran. Tú miras una lista: quién falta. Las fotos malas siguen llegando, pero ya no las buscas en un chat.',
        },
        enlaces: ['Enlace para que tus clientes suban sus facturas, con recordatorios', 'IA que lee las facturas y avisa de las fotos que no se leen', 'Auditoría: qué haría la IA en tu despacho y cuánto costaría'],
        preguntas: [
          {
            q: '¿Se conecta con mi programa de contabilidad?',
            a: 'Con la automatización de 690 €, los papeles quedan en tu carpeta, ordenados por cliente y trimestre. Para que entren solos en tu programa hace falta que la IA lea cada factura, y eso ya va a medida, tras la auditoría: con los programas que tienen conexión abierta (como a3innuva o Holded) se mandan directamente, y con los que importan ficheros (como Contasol), se prepara el fichero. Si tu programa ya trae un portal para tus clientes y te funciona, úsalo.',
          },
          {
            q: '¿Mis clientes tienen que instalar algo?',
            a: 'No. Es un enlace que se abre en el móvil: hacen la foto o suben el PDF, y ya está. Y para darlos de alta, pegas el listado de tus clientes en la hoja (te enseño cómo) o, si lo prefieres, te los cargo yo.',
          },
          {
            q: '¿El recordatorio sale desde mi correo?',
            a: 'Sí, desde tu dirección y con tu texto, en castellano, en catalán o en el idioma que quieras, uses Google, el Outlook de empresa u otro correo, y con permiso solo para enviar, no para leer tu correo. Tú eliges qué días sale.',
          },
          {
            q: '¿Y los datos de mis clientes?',
            a: 'Los papeles y el formulario van a tu cuenta, a tu nombre: yo no guardo ninguno ni me hace falta verlos. Si das de alta a tus clientes tú, yo no trato ningún dato suyo. Si prefieres que los cargue yo, lo hago como encargado del tratamiento, con su anexo firmado en el contrato.',
          },
        ],
        cierre: '¿Cuántos clientes te faltan ahora mismo por mandar los papeles del trimestre?',
        precios: { automatizaciones: '690€ + IVA, la subida y los recordatorios juntos, el mismo precio tengas 40 clientes o 400. Los 3 primeros meses de mantenimiento, incluidos; después, un solo Plan Básico de 60€/mes para todo lo que tengas conmigo, si lo quieres. Sin él sigue funcionando.' },
      },
      ca: {
        nombre: 'Gestories',
        titulo: 'Queden dos dies per presentar el trimestre, i les factures que falten t’arriben en fotos per WhatsApp, tortes i amb el tiquet arrugat.',
        entradilla: 'Que els papers t’arribin ordenats i no hagis de perseguir ningú: cada client puja les seves factures i el que li demanis des del seu enllaç, i al que no ho ha fet li arriba un recordatori des del teu correu. I si vols que la IA llegeixi les factures, en tregui les dades i t’avisi de les fotos que no es llegeixen, ho mirem a l’auditoria; sempre ho revisa una persona del teu despatx abans que compti.',
        descripcion: 'Per a gestories i assessories: els clients pugen les factures des d’un enllaç i els arriba un recordatori si no ho fan. Sense perseguir ningú al tancament.',
        ejemplo: {
          etiquetaCon: 'Amb la teva automatització',
          sin: 'Dia 18. Queden dos dies per al 303 i et falten els papers de molts dels teus clients. Truques, escrius per WhatsApp, i el que arriba són fotos tortes de tiquets arrugats, barrejades al xat amb tota la resta. Aquella nit les passes a mà.',
          con: 'Cada client té el seu enllaç per pujar les factures i el que li demanis des del mòbil, i van soles a la seva carpeta del trimestre, al teu Google Drive o al teu OneDrive. El dia 1, i un altre cop els dies que tu diguis, els que no han enviat res reben un recordatori amb el seu enllaç, des del teu correu i amb el teu text; els que ja ho han fet, ni se n’assabenten. Tu mires una llista: qui falta. Les fotos dolentes continuen arribant, però ja no les busques en un xat.',
        },
        enlaces: ['Enllaç perquè els teus clients pugin les factures, amb recordatoris', 'IA que llegeix les factures i avisa de les fotos que no es llegeixen', 'Auditoria: què faria la IA al teu despatx i quant costaria'],
        preguntas: [
          {
            q: 'Es connecta amb el meu programa de comptabilitat?',
            a: 'Amb l’automatització de 690 €, els papers queden a la teva carpeta, ordenats per client i trimestre. Perquè entrin sols al teu programa cal que la IA llegeixi cada factura, i això ja va a mida, després de l’auditoria: amb els programes que tenen connexió oberta (com a3innuva o Holded) s’envien directament, i amb els que importen fitxers (com Contasol), es prepara el fitxer. Si el teu programa ja porta un portal per als teus clients i et funciona, fes-lo servir.',
          },
          {
            q: 'Els meus clients han d’instal·lar res?',
            a: 'No. És un enllaç que s’obre al mòbil: fan la foto o pugen el PDF, i ja està. I per donar-los d’alta, enganxes el llistat dels teus clients al full (t’ensenyo com fer-ho) o, si ho prefereixes, te’ls carrego jo.',
          },
          {
            q: 'El recordatori surt des del meu correu?',
            a: 'Sí, des de la teva adreça i amb el teu text, en català, en castellà o en l’idioma que vulguis, facis servir Google, l’Outlook d’empresa o un altre correu, i amb permís només per enviar, no per llegir el teu correu. Tu tries quins dies surt.',
          },
          {
            q: 'I les dades dels meus clients?',
            a: 'Els papers i el formulari van al teu compte, al teu nom: jo no en guardo cap ni em cal veure’ls. Si dones d’alta els teus clients tu, jo no tracto cap dada seva. Si prefereixes que els carregui jo, ho faig com a encarregat del tractament, amb el seu annex signat al contracte.',
          },
        ],
        cierre: 'Quants clients et falten ara mateix per enviar els papers del trimestre?',
        precios: { automatizaciones: '690€ + IVA, la pujada i els recordatoris junts, el mateix preu tant si tens 40 clients com 400. Els 3 primers mesos de manteniment, inclosos; després, un sol Pla Bàsic de 60€/mes per a tot el que tinguis amb mi, si el vols. Sense ell continua funcionant.' },
      },
    },
  },
  {
    // Hechos: la investigacion del doc 41 de la boveda («Clinicas», aprobada por Ruben el 17/12 con la opcion A: trabaja solo,
    // no coge el telefono mientras trata y el que no viene deja la hora vacia; sin cifras, que solo dan quienes venden). Lo
    // que hace el programa de citas (teselar-citas): recordatorio por correo 24 h antes con solo fecha y hora (E2, E4), el
    // correo opcional (D42), anular desde el correo (C3), citas que se repiten (C6), «vino»/«no vino» (C5, K2), las normas
    // antes de confirmar y en el correo (D88), sin texto libre (D7), «Dar de alta» en salud y «Perdidos» (D86, D110). Sin
    // lista de espera ni cobro (D11): no se promete. Textos decididos con Ruben el 18/12 (titular A, entradilla A, ejemplo,
    // preguntas A y detalles en bloque; tras la primera pasada del ensayo: los datos en la UE y el anexo, el alta en
    // positivo, el paciente que llama o no mira el correo y varios fisios con bonos; tras la segunda: la hora sale libre en la pagina (no hay
    // lista de espera), lo que hace Teselar queda a su nombre (D71), Google Calendar sin el servicio y la resena se apaga (P14); tras la tercera: el calendario de la
    // clinica (D17), el anexo dice que empresas guardan los datos, el dia cerrado avisa (C6) y los idiomas, con el extra en la charla; tras la cuarta: la politica de
    // privacidad nombra las empresas y el borrado a los 30 dias (Z2); tras la quinta: el frances «se puede
    // anadir» y el Excel con las duraciones, como pregunta propia; tras la sexta: el
    // Excel o el papel se pasan una vez firmado el anexo). FisioVAM ya no existe como tal (Ruben, 17/12): sin dependencia.
    id: 'clinicas', idiomas: ['es', 'ca'],
    slug: { es: 'fisioterapia-y-clinicas', ca: 'fisioterapia-i-cliniques' },
    servicios: ['citas', 'web-esencial'], faqs: ['q10'], trabajo: 'reservas',
    textos: {
      es: {
        nombre: 'Fisioterapia y clínicas',
        titulo: 'Estás con un paciente en la camilla, el móvil vibra en el bolsillo, y a las cinco el siguiente no aparece.',
        entradilla: 'Tu paciente reserva solo, cuando le va bien, en tu página de citas. El día antes le llega el recordatorio por correo, y si no puede venir, la anula desde ese mismo correo y la hora vuelve a salir libre en tu página. Tú sigues con el que tienes en la camilla.',
        descripcion: 'Programa de citas para fisioterapeutas y clínicas de la Costa Brava: tus pacientes reservan solos y les llega el recordatorio. 150 € + 29 €/mes + IVA.',
        ejemplo: {
          etiquetaCon: 'Con tu página de citas',
          sin: 'Tienes a un paciente en la camilla y el móvil vibra tres veces. No lo miras. Entre uno y otro contestas: uno quiere hora el jueves, otro pregunta si puede cambiar la suya. A las cinco tenías al que viene cada semana; no aparece ni avisa, y esa hora ya no se la puedes dar a nadie.',
          con: 'Reservan desde tu web, tu ficha de Google o el enlace que mandas por WhatsApp, y solo ven las horas libres. Al que viene cada semana le apuntas tú las sesiones de una vez, cada siete días, y si alguna cae en un día que cierras, el programa te avisa. El día antes, si te ha dejado su correo, le llega el recordatorio, sin decir el motivo de la cita; si no puede venir, la anula desde ahí y la hora sale libre en tu página. Y si alguien falla una y otra vez, lo ves en su ficha.',
        },
        enlaces: ['Programa de citas para fisioterapeutas y clínicas', 'Página web para tu clínica, con el botón de reservar'],
        preguntas: [
          { q: '¿Y los datos de salud de mis pacientes?', a: 'Para reservar no hay ningún campo donde escribir: piden nombre, teléfono y, si quieren, correo. El recordatorio dice solo la fecha y la hora, y el servicio no sale en el asunto de ningún correo. El historial clínico sigue donde lo tienes. Los datos de tus pacientes se guardan en la Unión Europea, bajo sus normas; yo los trato como encargado del tratamiento, con su anexo firmado en el contrato, que dice qué empresas los guardan (también están en la política de privacidad); solo entro para configurarlo o arreglar algo, y lo que hago queda a mi nombre. En el Google Calendar de la clínica sale el nombre del paciente, pero no el servicio, y la petición de reseña en Google se puede apagar. Si lo dejas, te llevas tus pacientes y tus citas en un Excel, y a los 30 días se borran.' },
          { q: '¿Y el paciente que deja de venir porque ya está bien?', a: 'Le das el alta en su ficha. El programa te enseña los pacientes que hace tiempo que no vienen, por si quieres escribirles; los que tienen el alta no salen ahí, y si vuelven, cuentan otra vez. Las sesiones que le quedaban las anulas de una vez y esas horas vuelven a quedar libres. El recordatorio sirve para quien se olvida, no para quien ya no necesita venir: para eso está el alta.' },
          { q: '¿Puedo pedir que avisen con tiempo si no vienen?', a: 'Sí. Escribes tus normas (por ejemplo, avisar con 24 horas) y el paciente las ve antes de confirmar y otra vez en el correo. Hasta cuántas horas antes puede cambiar o anular desde el correo, lo decides tú. Cobrar la sesión perdida no lo hace el programa: si la cobras, la sigues cobrando como hoy.' },
          { q: '¿Y el paciente mayor que prefiere llamar, o que no mira el correo?', a: 'Lo apuntas tú en el mismo programa: la cita ocupa su hueco y nadie puede reservar encima. Si no mira el correo, el recordatorio por correo no le sirve; con la versión con WhatsApp, le llega por WhatsApp.' },
          { q: '¿Y si somos varios, o vendo bonos?', a: 'Cada fisio tiene su agenda y, si quieres, su propia cuenta, en la que ve solo sus citas; el paciente elige con quién o «me da igual». La cuota incluye hasta tres agendas y, desde la cuarta, cada una son 8 €/mes más. Los bonos los apuntas con sus sesiones, y cada vez que el paciente viene se descuenta una. Se apuntan, no se cobran: lo sigues cobrando como hoy. La página de reserva y los correos salen en castellano, catalán o inglés; si necesitas otro idioma, como el francés, se puede añadir: lo hablamos en la charla y te digo lo que cuesta.' },
          { q: '¿Y si hoy lo llevo todo en un Excel o en papel?', a: 'La agenda que ya tienes la pasamos al programa al empezar, con tus pacientes, una vez firmado el anexo de encargado del tratamiento. Cada servicio lleva su duración: la primera visita puede ser más larga que el seguimiento, y el programa solo ofrece los huecos donde cabe.' },
        ],
        cierre: '¿Cuántas horas se te quedaron vacías el mes pasado porque alguien no vino ni avisó?',
      },
      ca: {
        nombre: 'Fisioteràpia i clíniques',
        titulo: 'Estàs amb un pacient a la llitera, el mòbil et vibra a la butxaca, i a les cinc el següent no apareix.',
        entradilla: 'El teu pacient reserva sol, quan li va bé, a la teva pàgina de cites. El dia abans li arriba el recordatori per correu, i si no pot venir, l’anul·la des d’aquest mateix correu i l’hora torna a sortir lliure a la teva pàgina. Tu continues amb el que tens a la llitera.',
        descripcion: 'Programa de cites per a fisioterapeutes i clíniques de la Costa Brava: els teus pacients reserven sols i els arriba el recordatori. 150 € + 29 €/mes + IVA.',
        ejemplo: {
          etiquetaCon: 'Amb la teva pàgina de cites',
          sin: 'Tens un pacient a la llitera i el mòbil vibra tres vegades. No el mires. Entre l’un i l’altre contestes: un vol hora per dijous, un altre pregunta si pot canviar la seva. A les cinc tenies el que ve cada setmana; no apareix ni avisa, i aquesta hora ja no la pots donar a ningú.',
          con: 'Reserven des de la teva web, la teva fitxa de Google o l’enllaç que envies per WhatsApp, i només veuen les hores lliures. Al que ve cada setmana li apuntes tu les sessions d’una vegada, cada set dies, i si alguna cau en un dia que tanques, el programa t’avisa. El dia abans, si t’ha deixat el seu correu, li arriba el recordatori, sense dir el motiu de la cita; si no pot venir, l’anul·la des d’allà i l’hora surt lliure a la teva pàgina. I si algú falla un cop i un altre, ho veus a la seva fitxa.',
        },
        enlaces: ['Programa de cites per a fisioterapeutes i clíniques', 'Pàgina web per a la teva clínica, amb el botó de reservar'],
        preguntas: [
          { q: 'I les dades de salut dels meus pacients?', a: 'Per reservar no hi ha cap camp on escriure: es demana nom, telèfon i, si volen, correu. El recordatori diu només la data i l’hora, i el servei no surt a l’assumpte de cap correu. L’historial clínic continua on el tens. Les dades dels teus pacients es guarden a la Unió Europea, sota les seves normes; jo les tracto com a encarregat del tractament, amb el seu annex signat al contracte, que diu quines empreses les guarden (també són a la política de privacitat); només hi entro per configurar-lo o arreglar alguna cosa, i el que faig queda al meu nom. Al Google Calendar de la clínica hi surt el nom del pacient, però no el servei, i la petició de ressenya a Google es pot desactivar. Si ho deixes, t’emportes els teus pacients i les teves cites en un Excel, i al cap de 30 dies s’esborren.' },
          { q: 'I el pacient que deixa de venir perquè ja està bé?', a: 'Li dones l’alta a la seva fitxa. El programa t’ensenya els pacients que fa temps que no venen, per si els vols escriure; els que tenen l’alta no hi surten, i si tornen, tornen a comptar. Les sessions que li quedaven les anul·les d’una vegada i aquestes hores tornen a quedar lliures. El recordatori serveix per a qui s’oblida, no per a qui ja no necessita venir: per a això hi ha l’alta.' },
          { q: 'Puc demanar que avisin amb temps si no venen?', a: 'Sí. Escrius les teves normes (per exemple, avisar amb 24 hores) i el pacient les veu abans de confirmar i un altre cop al correu. Fins quantes hores abans pot canviar o anul·lar des del correu, ho decideixes tu. Cobrar la sessió perduda no ho fa el programa: si la cobres, la continues cobrant com avui.' },
          { q: 'I el pacient gran que prefereix trucar, o que no mira el correu?', a: 'L’apuntes tu al mateix programa: la cita ocupa el seu forat i ningú no hi pot reservar al damunt. Si no mira el correu, el recordatori per correu no li serveix; amb la versió amb WhatsApp, li arriba per WhatsApp.' },
          { q: 'I si som diversos, o venc bons?', a: 'Cada fisio té la seva agenda i, si vols, el seu propi compte, en el qual veu només les seves cites; el pacient tria amb qui o «m’és igual». La quota inclou fins a tres agendes i, des de la quarta, cadascuna són 8 €/mes més. Els bons els apuntes amb les seves sessions, i cada vegada que el pacient ve se’n descompta una. S’apunten, no es cobren: el continues cobrant com avui. La pàgina de reserva i els correus surten en castellà, català o anglès; si necessites un altre idioma, com el francès, es pot afegir: ho parlem a la xerrada i et dic el que costa.' },
          { q: 'I si avui ho porto tot en un Excel o en paper?', a: 'L’agenda que ja tens la passem al programa en començar, amb els teus pacients, un cop signat l’annex d’encarregat del tractament. Cada servei porta la seva durada: la primera visita pot ser més llarga que el seguiment, i el programa només ofereix els forats on cap.' },
        ],
        cierre: 'Quantes hores se’t van quedar buides el mes passat perquè algú no va venir ni va avisar?',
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
    // Por procesos (ADR-134) y un solo mantenimiento por cliente (ADR-121, 12/11; Ruben, 16/12: la A).
    es: 'Hasta nueve procesos, combinados como quieras: trabajos y partes, fichajes, facturas y cobros… 5.900€ con tres; cada uno más, unos 1.670€; los nueve, 15.930€, + IVA. El primer año de mantenimiento, incluido; después, uno solo de 60€/mes para todo lo que te monte.',
    ca: 'Fins a nou processos, combinats com vulguis: feines i parts, fitxatges, factures i cobraments… 5.900€ amb tres; cadascun de més, uns 1.670€; tots nou, 15.930€, + IVA. El primer any de manteniment, inclòs; després, un de sol de 60€/mes per a tot el que et munti.',
    en: 'Up to nine processes, combined however you like: jobs and job sheets, clocking in, invoices and payments… 5,900€ with three; each extra one, about 1,670€; all nine, 15,930€, + VAT. The first year of maintenance included; after that, a single 60€/month plan for everything I set up.',
  },
};

/** La demo de un gremio con su sector ya elegido: captura propia, su linea y un enlace que no cuenta como enlace de Ruben
 *  (`desde=gremio`, src/lib/demo/enlace.ts). `undefined` si el gremio usa el trabajo general. */
export function demoDeGremio(g: Gremio, lng: Locale) {
  const tx = g.textos[lng]?.demo;
  if (!g.demo || !tx) return undefined;
  // Las partes que se ven: en el panel los tecnicos van siempre primero, y al taller no le preocupan (doc 32).
  return { imagen: `/trabajos/demo-${g.demo.sector}-${lng}.webp`, href: `/${lng}/demo?sector=${g.demo.sector}&lleva=${g.demo.lleva.join(',')}&desde=gremio`, ...tx };
}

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
