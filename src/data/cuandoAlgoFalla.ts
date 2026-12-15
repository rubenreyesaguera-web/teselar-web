// «Cuando algo falla»: el recurso del hilo «Cuando algo falla» (semana 6 de Instagram).
// Textos aprobados por Rubén el 2/12/2026 en castellano y el 3/12 en catalán (Softcatalà más su revisión); inglés pendiente de su revisión.
// Fuente y fuentes oficiales de cada paso: docs/recursos/cuando-algo-falla.{es,ca,en}.md. Doc 06 de la bóveda.

export type Idioma = 'es' | 'ca' | 'en';
export type Respuesta = 'si' | 'no' | 'nose';

export const SLUG = 'cuando-algo-falla';

export interface Pregunta {
  id: string;
  pregunta: string;
  comoSaberlo: string;
  // Nombre corto para el resultado («Tienes 2 por arreglar: la copia y el aviso»).
  corto: string;
}

export interface TextosRecurso {
  titulo: string;
  tituloCorto: string;
  descripcion: string;
  entradilla: string;
  respuestas: Record<Respuesta, string>;
  notaNoLoSe: string;
  preguntas: Pregunta[];
  progreso: (hechas: number, total: number) => string;
  puerta: {
    titulo: string;
    texto: string;
    email: string;
    placeholder: string;
    consentimientoAntes: string;
    consentimientoEnlace: string;
    consentimientoDespues: string;
    boton: string;
    enviando: string;
    errorConsentimiento: string;
    // Con algún «no», el título dice cuántos y el correo se pide para ver cuáles (Rubén, 3/12, C); con cinco «sí», el de siempre.
    tituloFallos: (n: number) => string;
    textoFallos: (n: number) => string;
    // Si falla el envío, el enlace a WhatsApp para que no se pierda el contacto (Rubén, 3/12).
    errorEnvio: string;
    errorEnvioEnlace: string;
    whatsappTexto: string;
  };
  resultado: {
    titulo: string;
    todoSi: string;
    pocos: (n: number, cuales: string, primera: string) => string;
    muchos: string;
    // Si la copia está en «sí», «Empieza por la copia» sería falso: se dice la primera que falla (texto de Claude).
    muchosSinCopia: (primera: string) => string;
    enCamino: string;
    spam: string;
    diagnostico: string;
    diagnosticoBoton: string;
    otraVez: string;
  };
  // El aviso de salida de la portada, cuando este es el recurso destacado (doc 06, 2/12). Textos de Claude.
  salida: { titulo: string; texto: string; boton: string; cerrar: string };
  articulo: { titulo: string; texto: string }[];
  articuloTitulo: string;
  /** La pregunta del bloque de cierre, debajo del articulo (Ruben, 15/12, ADR-126). */
  cierrePregunta: string;
  y: string;
}

export const TEXTOS: Record<Idioma, TextosRecurso> = {
  es: {
    titulo: 'Cuando algo falla: 5 comprobaciones rápidas para tu negocio',
    tituloCorto: 'Cuando algo falla',
    descripcion:
      'Cinco preguntas para saber si, cuando algo falla en tu negocio, te enteras y lo recuperas: la copia de seguridad, la web, los accesos, el correo y WhatsApp.',
    entradilla:
      'Si mañana se te rompe el móvil, se cae la web o se va quien te la hizo, ¿qué pierdes? Contesta cinco preguntas y te digo qué te falta, con los pasos para arreglarlo en tu correo.',
    respuestas: { si: 'Sí', no: 'No', nose: 'No lo sé' },
    notaNoLoSe: '«No lo sé» cuenta como no.',
    preguntas: [
      {
        id: 'copia',
        pregunta: '¿Has recuperado alguna vez algo de tu copia de seguridad?',
        comoSaberlo: 'Busca en tu copia (Drive, OneDrive, iCloud o un disco) un archivo de hace un mes y ábrelo.',
        corto: 'la copia',
      },
      {
        id: 'aviso',
        pregunta: 'Si tu web deja de funcionar, ¿te llega un aviso a ti?',
        comoSaberlo: 'Pregúntale a quien te la lleva a quién le llega el aviso cuando se cae.',
        corto: 'el aviso de la web',
      },
      {
        id: 'accesos',
        pregunta: 'Si alguien dejó de trabajar contigo, ¿le quitaste los accesos?',
        comoSaberlo:
          'Cuenta también a quien te hizo la web o te llevaba las redes. En Instagram, mira «Dónde has iniciado sesión»; en Google, «Tus dispositivos».',
        corto: 'los accesos',
      },
      {
        id: 'correo',
        pregunta: 'Si pierdes el móvil hoy, ¿podrías volver a entrar en tu correo?',
        comoSaberlo:
          'En tu cuenta de Google o Microsoft, mira el teléfono y el correo de recuperación. ¿Son tuyos y están al día?',
        corto: 'el correo',
      },
      {
        id: 'whatsapp',
        pregunta: '¿El WhatsApp de tu negocio guarda copia solo?',
        comoSaberlo: 'En WhatsApp, Ajustes → Chats → Copia de seguridad, mira la fecha de la última.',
        corto: 'WhatsApp',
      },
    ],
    progreso: (h, t) => `${h} de ${t}`,
    puerta: {
      titulo: 'Tu resultado está listo',
      texto: 'Para verlo, déjame tu correo. Te llega también el PDF con los pasos para arreglar cada «no».',
      email: 'Tu correo',
      placeholder: 'correo@ejemplo.com',
      consentimientoAntes: 'Acepto la',
      consentimientoEnlace: 'política de privacidad',
      consentimientoDespues: 'y quiero recibir este recurso por correo.',
      boton: 'Ver mi resultado',
      enviando: 'Enviando…',
      errorConsentimiento: 'Para enviártelo, marca la casilla de la política de privacidad.',
      tituloFallos: (n) => (n === 1 ? 'Tienes 1 cosa por arreglar' : `Tienes ${n} cosas por arreglar`),
      textoFallos: (n) =>
        n === 1
          ? 'Déjame tu correo para ver cuál. Te mando también el PDF con los pasos para arreglarla.'
          : 'Déjame tu correo para ver cuáles. Te mando también el PDF con los pasos para arreglarlas.',
      errorEnvio: 'No se ha podido enviar. Vuelve a intentarlo en unos segundos; si sigue fallando,',
      errorEnvioEnlace: 'escríbeme por WhatsApp',
      whatsappTexto: 'Hola, Rubén: quería el recurso «Cuando algo falla» y el formulario no me deja enviarlo.',
    },
    resultado: {
      titulo: 'Tu resultado',
      todoSi:
        'Si algo falla, te enteras y lo recuperas. Guarda los pasos para cuando cambie algo: un empleado nuevo, una web nueva, otro móvil.',
      pocos: (n, cuales, primera) =>
        `Tienes ${n} por arreglar: ${cuales}. Empieza por ${primera}.`,
      muchos:
        'Si mañana algo falla, lo más probable es que te enteres tarde o que no lo puedas recuperar. Empieza por la copia: es lo único que no tiene arreglo después.',
      muchosSinCopia: (p) =>
        `Si mañana algo falla, lo más probable es que te enteres tarde o que no lo puedas recuperar. Empieza por ${p}.`,
      enCamino: 'Los pasos ya van de camino a tu correo.',
      spam: 'Si en unos minutos no lo ves, mira en la carpeta de spam.',
      diagnostico: 'Si prefieres no hacerlo solo, lo miramos juntos por videollamada: una charla gratuita de 30 minutos.',
      diagnosticoBoton: 'Reservar la charla gratuita',
      otraVez: 'Volver a contestar',
    },
    salida: {
      titulo: 'Antes de irte: 5\u00a0comprobaciones rápidas',
      texto: 'Si mañana falla algo, ¿te enteras a tiempo y lo recuperas? Cinco preguntas de sí o no, y sabes qué te falta.',
      boton: 'Hacer la comprobación',
      cerrar: 'No, gracias',
    },
    articuloTitulo: 'Lo que hay detrás de cada pregunta',
    cierrePregunta: 'Si mañana falla una de las cinco, ¿quién se entera primero: tú o tu cliente?',
    articulo: [
      {
        titulo: 'Copia de seguridad: tenerla no es lo mismo que haberla probado',
        texto:
          'Muchas copias se hacen solas y nadie las abre nunca. Una copia que no has abierto nunca puede estar vacía, a medias o ser de otra carpeta, y eso se descubre el día que hace falta. Probarla es abrir en ella un archivo de hace un mes.',
      },
      {
        titulo: 'Mi página web no funciona: ¿quién se entera primero?',
        texto:
          'Si nadie vigila tu web, lo normal es que el primero en verla caída sea un cliente. Hay servicios gratuitos que la revisan cada pocos minutos y avisan por correo. Lo que importa es a quién le llega ese aviso.',
      },
      {
        titulo: 'Si alguien deja de trabajar contigo',
        texto:
          'Un empleado, o quien te hizo la web o te llevaba las redes: si nadie cambia las contraseñas, sigue pudiendo entrar. Empieza por el correo, porque con él se recuperan casi todas las demás.',
      },
      {
        titulo: 'Copia de seguridad de WhatsApp Business',
        texto:
          'Las conversaciones con tus clientes están en el móvil. Si no hay copia automática, un móvil perdido se las lleva.',
      },
    ],
    y: 'y',
  },
  ca: {
    titulo: 'Quan alguna cosa falla: 5 comprovacions ràpides per al teu negoci',
    tituloCorto: 'Quan alguna cosa falla',
    descripcion:
      'Cinc preguntes per saber si, quan alguna cosa falla al teu negoci, te n’assabentes i ho recuperes: la còpia de seguretat, la web, els accessos, el correu i WhatsApp.',
    entradilla:
      'Si demà se’t trenca el mòbil, cau la web o se’n va qui te la va fer, què perds? Contesta cinc preguntes i et dic què et falta, amb els passos per arreglar-ho al teu correu.',
    respuestas: { si: 'Sí', no: 'No', nose: 'No ho sé' },
    notaNoLoSe: '«No ho sé» compta com a no.',
    preguntas: [
      {
        id: 'copia',
        pregunta: 'Has recuperat mai alguna cosa de la teva còpia de seguretat?',
        comoSaberlo: 'Busca a la teva còpia (Drive, OneDrive, iCloud o un disc) un arxiu de fa un mes i obre’l.',
        corto: 'la còpia',
      },
      {
        id: 'aviso',
        pregunta: 'Si la teva web deixa de funcionar, t’arriba un avís a tu?',
        comoSaberlo: 'Pregunta a qui te la porta a qui li arriba l’avís quan cau.',
        corto: 'l’avís de la web',
      },
      {
        id: 'accesos',
        pregunta: 'Si algú ha deixat de treballar amb tu, li vas treure els accessos?',
        comoSaberlo:
          'Compta també qui et va fer la web o et portava les xarxes. A Instagram, mira «On has iniciat sessió»; a Google, «Els teus dispositius».',
        corto: 'els accessos',
      },
      {
        id: 'correo',
        pregunta: 'Si perds el mòbil avui, podries tornar a entrar al teu correu?',
        comoSaberlo:
          'Al teu compte de Google o Microsoft, mira el telèfon i el correu de recuperació. Són teus i estan al dia?',
        corto: 'el correu',
      },
      {
        id: 'whatsapp',
        pregunta: 'El WhatsApp del teu negoci fa còpia tot sol?',
        comoSaberlo: 'A WhatsApp, Ajustes → Chats → Copia de seguridad, mira la data de l’última.',
        corto: 'WhatsApp',
      },
    ],
    progreso: (h, t) => `${h} de ${t}`,
    puerta: {
      titulo: 'El teu resultat és a punt',
      texto: 'Per veure’l, deixa’m el teu correu. També t’arribarà el PDF amb els passos per arreglar cada «no».',
      email: 'El teu correu',
      placeholder: 'correu@exemple.com',
      consentimientoAntes: 'Accepto la',
      consentimientoEnlace: 'política de privacitat',
      consentimientoDespues: 'i vull rebre aquest recurs per correu.',
      boton: 'Veure el meu resultat',
      enviando: 'Enviant…',
      errorConsentimiento: 'Per enviar-te’l, marca la casella de la política de privacitat.',
      tituloFallos: (n) => (n === 1 ? 'Tens 1 cosa per arreglar' : `Tens ${n} coses per arreglar`),
      textoFallos: (n) =>
        n === 1
          ? 'Deixa’m el teu correu per veure quina. També t’envio el PDF amb els passos per arreglar-la.'
          : 'Deixa’m el teu correu per veure quines. També t’envio el PDF amb els passos per arreglar-les.',
      errorEnvio: 'No s’ha pogut enviar. Torna-ho a provar d’aquí a uns segons; si continua fallant,',
      errorEnvioEnlace: 'escriu-me per WhatsApp',
      whatsappTexto: 'Hola, Rubén: volia el recurs «Quan alguna cosa falla» i el formulari no em deixa enviar-lo.',
    },
    resultado: {
      titulo: 'El teu resultat',
      todoSi:
        'Si alguna cosa falla, te n’assabentes i ho recuperes. Guarda els passos per a quan canviï alguna cosa: un empleat nou, una web nova, un altre mòbil.',
      // «En tens»: sin el sustantivo hace falta el pronom «en» (corrector de Softcatalà; Rubén, 3/12).
      pocos: (n, cuales, primera) => `En tens ${n} per arreglar: ${cuales}. Comença per ${primera}.`,
      muchos:
        'Si demà alguna cosa falla, el més probable és que te n’assabentis tard o que no ho puguis recuperar. Comença per la còpia: és l’única cosa que no té solució després.',
      muchosSinCopia: (p) =>
        `Si demà alguna cosa falla, el més probable és que te n’assabentis tard o que no ho puguis recuperar. Comença per ${p}.`,
      enCamino: 'Els passos ja van de camí al teu correu.',
      spam: 'Si d’aquí a uns minuts no el veus, mira a la carpeta de correu brossa.',
      diagnostico: 'Si prefereixes no fer-ho sol, ho mirem junts per videotrucada: una xerrada gratuïta de 30 minuts.',
      diagnosticoBoton: 'Reservar la xerrada gratuïta',
      otraVez: 'Tornar a contestar',
    },
    salida: {
      titulo: 'Abans de marxar: 5\u00a0comprovacions ràpides',
      texto: 'Si demà falla alguna cosa, te n’assabentes a temps i ho recuperes? Cinc preguntes de sí o no, i sabràs què et falta.',
      boton: 'Fer la comprovació',
      cerrar: 'No, gràcies',
    },
    articuloTitulo: 'El que hi ha darrere de cada pregunta',
    cierrePregunta: "Si demà falla una de les cinc, qui se n'assabenta primer: tu o el teu client?",
    articulo: [
      {
        titulo: 'Còpia de seguretat: tenir-la no és el mateix que haver-la provat',
        texto:
          'Moltes còpies es fan soles i ningú no les obre mai. Una còpia que no has obert mai pot estar buida, a mig fer o ser d’una altra carpeta, i això es descobreix el dia que fa falta. Provar-la és obrir-hi un arxiu de fa un mes.',
      },
      {
        titulo: 'La meva pàgina web no funciona: qui se n’assabenta primer?',
        texto:
          'Si ningú no vigila la teva web, el més normal és que el primer a veure-la caiguda sigui un client. Hi ha serveis gratuïts que la revisen cada pocs minuts i avisen per correu. El que importa és a qui li arriba aquest avís.',
      },
      {
        titulo: 'Si algú deixa de treballar amb tu',
        texto:
          'Un empleat, o qui et va fer la web o et portava les xarxes: si ningú no canvia les contrasenyes, hi continua podent entrar. Comença pel correu, perquè amb ell es recuperen gairebé totes les altres.',
      },
      {
        titulo: 'Còpia de seguretat de WhatsApp Business',
        texto:
          'Les converses amb els teus clients són al mòbil. Si no hi ha còpia automàtica, un mòbil perdut se les emporta.',
      },
    ],
    y: 'i',
  },
  en: {
    titulo: 'When something breaks: 5 quick checks for your business',
    tituloCorto: 'When something breaks',
    descripcion:
      'Five questions to see whether you’d find out in time, and get it back, when something breaks: backups, your website, access, email and WhatsApp.',
    entradilla:
      'If your phone broke tomorrow, your website went down or the person who built it left, what would you lose? Answer five questions and I’ll tell you what’s missing, with the steps to fix it in your inbox.',
    respuestas: { si: 'Yes', no: 'No', nose: 'I don’t know' },
    notaNoLoSe: '“I don’t know” counts as no.',
    preguntas: [
      {
        id: 'copia',
        pregunta: 'Have you ever restored anything from your backup?',
        comoSaberlo: 'Find a month-old file in your backup (Drive, OneDrive, iCloud or a hard drive) and open it.',
        corto: 'the backup',
      },
      {
        id: 'aviso',
        pregunta: 'If your website stops working, does the alert reach you?',
        comoSaberlo: 'Ask whoever runs it who gets the alert when it goes down.',
        corto: 'the website alert',
      },
      {
        id: 'accesos',
        pregunta: 'If someone stopped working with you, did you remove their access?',
        comoSaberlo:
          'Include whoever built your website or ran your social media. On Instagram, look at “Where you’re logged in”; on Google, “Your devices”.',
        corto: 'access',
      },
      {
        id: 'correo',
        pregunta: 'If you lost your phone today, could you get back into your email?',
        comoSaberlo:
          'In your Google or Microsoft account, look at the recovery phone and recovery email. Are they yours, and up to date?',
        corto: 'your email',
      },
      {
        id: 'whatsapp',
        pregunta: 'Does your business WhatsApp back itself up?',
        comoSaberlo: 'In WhatsApp, Settings → Chats → Chat backup, look at the date of the last one.',
        corto: 'WhatsApp',
      },
    ],
    progreso: (h, t) => `${h} of ${t}`,
    puerta: {
      titulo: 'Your result is ready',
      texto: 'To see it, leave your email. You’ll also get the PDF with the steps to fix each “no”.',
      email: 'Your email',
      placeholder: 'email@example.com',
      consentimientoAntes: 'I accept the',
      consentimientoEnlace: 'privacy policy',
      consentimientoDespues: 'and want to receive this resource by email.',
      boton: 'See my result',
      enviando: 'Sending…',
      errorConsentimiento: 'To send it, tick the privacy policy box.',
      tituloFallos: (n) => (n === 1 ? 'You have 1 thing to fix' : `You have ${n} things to fix`),
      textoFallos: (n) =>
        n === 1
          ? 'Leave your email to see which one. I’ll also send you the PDF with the steps to fix it.'
          : 'Leave your email to see which ones. I’ll also send you the PDF with the steps to fix them.',
      errorEnvio: 'It couldn’t be sent. Try again in a few seconds; if it still fails,',
      errorEnvioEnlace: 'message me on WhatsApp',
      whatsappTexto: 'Hi Rubén, I wanted the “When something breaks” resource and the form won’t let me send it.',
    },
    resultado: {
      titulo: 'Your result',
      todoSi:
        'If something breaks, you’ll find out and get it back. Keep the steps for when something changes: a new employee, a new website, a new phone.',
      pocos: (n, cuales, primera) => `You have ${n} to fix: ${cuales}. Start with ${primera}.`,
      muchos:
        'If something breaks tomorrow, you’ll most likely find out late or be unable to get it back. Start with the backup: it’s the only one you can’t fix afterwards.',
      muchosSinCopia: (p) =>
        `If something breaks tomorrow, you’ll most likely find out late or be unable to get it back. Start with ${p}.`,
      enCamino: 'The steps are on their way to your inbox.',
      spam: 'If you don’t see it in a few minutes, check your spam folder.',
      diagnostico: 'If you’d rather not do it alone, we can go through it together over video: a free 30-minute intro call.',
      diagnosticoBoton: 'Book a free intro call',
      otraVez: 'Answer again',
    },
    salida: {
      titulo: 'Before you go: 5\u00a0quick checks',
      texto: 'If something broke tomorrow, would you find out in time and get it back? Five yes-or-no questions, and you’ll know what’s missing.',
      boton: 'Take the check',
      cerrar: 'No, thanks',
    },
    articuloTitulo: 'What’s behind each question',
    cierrePregunta: 'If one of the five fails tomorrow, who finds out first: you or your customer?',
    articulo: [
      {
        titulo: 'Backups: having one isn’t the same as having tested it',
        texto:
          'Many backups run on their own and nobody ever opens them. A backup you’ve never opened could be empty, half done or of the wrong folder, and you find out the day you need it. Testing it means finding a file from a month ago in it and opening it.',
      },
      {
        titulo: 'My website isn’t working: who finds out first?',
        texto:
          'If nobody watches your website, the first to see it down is usually a customer. There are free services that check it every few minutes and send an email alert. What matters is who gets that alert.',
      },
      {
        titulo: 'When someone stops working with you',
        texto:
          'An employee, or whoever built your website or ran your social media: if nobody changes the passwords, they can still get in. Start with your email, because it can recover almost all the others.',
      },
      {
        titulo: 'WhatsApp Business backup',
        texto: 'Your conversations with customers live on your phone. Without automatic backups, a lost phone takes them with it.',
      },
    ],
    y: 'and',
  },
};

export function idiomaValido(lng: string): Idioma {
  return lng === 'ca' || lng === 'en' ? lng : 'es';
}

// Junta los nombres cortos: «la copia», «la copia y el aviso».
export function lista(nombres: string[], y: string): string {
  if (nombres.length <= 1) return nombres.join('');
  return `${nombres.slice(0, -1).join(', ')} ${y} ${nombres[nombres.length - 1]}`;
}

// El resultado se calcula aquí y no en el componente para poder probarlo sin pintar nada.
export function calcularResultado(respuestas: Record<string, Respuesta>, idioma: Idioma) {
  const t = TEXTOS[idioma];
  const fallos = t.preguntas.filter((p) => respuestas[p.id] !== 'si');
  if (fallos.length === 0) return { nivel: 'todo' as const, fallos, texto: t.resultado.todoSi };
  if (fallos.length <= 2) {
    const cortos = fallos.map((f) => f.corto);
    return {
      nivel: 'pocos' as const,
      fallos,
      texto: t.resultado.pocos(fallos.length, lista(cortos, t.y), cortos[0]),
    };
  }
  const conCopia = fallos.some((f) => f.id === 'copia');
  return {
    nivel: 'muchos' as const,
    fallos,
    texto: conCopia ? t.resultado.muchos : t.resultado.muchosSinCopia(fallos[0].corto),
  };
}

// Para el correo (Rubén, 3/12, C): el servidor recalcula el resultado desde las cinco respuestas, con nuestros textos.
// La página no manda texto libre: si lo mandara, cualquiera podría hacer que Make enviara lo que quisiera desde la cuenta.
export function respuestasValidas(x: unknown): Record<string, Respuesta> | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const r = x as Record<string, unknown>;
  const ids = TEXTOS.es.preguntas.map((p) => p.id);
  if (Object.keys(r).length !== ids.length) return null;
  for (const id of ids) if (r[id] !== 'si' && r[id] !== 'no' && r[id] !== 'nose') return null;
  return r as Record<string, Respuesta>;
}
