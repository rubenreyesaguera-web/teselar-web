// Genera los PDF de «Cuando algo falla» en public/pdfs/: una guía con portada, carta de Rubén, los cinco apartados y
// una ficha de emergencia rellenable al final (decisiones de Rubén del 10/12/2026, doc 06 de la bóveda, «PDF rehecho
// como guía»). Es el primer contacto que recibe un lead: tiene que verse serio y profesional, y leerse como una guía,
// no como un cuaderno (la ficha y las casillas son para quien quiera).
//
// Tres piezas que se unen con pdf-lib:
//   1. Portada y cuerpo, en un solo render: la portada a sangre (@page :first sin márgenes) y el cuerpo con pie y número.
//   2. La ficha, en un render aparte de una página sin márgenes, para conocer en milímetros dónde va cada campo.
//   3. Los campos de la ficha (AcroForm), encima de las cajas dibujadas en el HTML: se rellenan en pantalla o a mano.
//
// Pasos comprobados en la ayuda oficial de cada servicio el 2/12/2026 (docs/recursos/cuando-algo-falla.{es,ca,en}.md).
// Colores de las propuestas (Brand_Identity, 2/12): números en #0b5c4f, azul de marca #083C58, cian solo de adorno.
// En el texto y en los metadatos no hay rastro de con qué se hizo (CLAUDE.md de TESELAR).
//
//   bun scripts/pdf-cuando-algo-falla.ts                 # los idiomas que haya, a public/pdfs/
//   SALIDA=/tmp/x bun scripts/pdf-cuando-algo-falla.ts es   # uno, a otra carpeta (para revisar sin tocar la web)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

type Lng = 'es' | 'ca' | 'en';
// enlace: solo direcciones documentadas en la ayuda oficial del servicio (comprobadas el 10/12/2026); la ruta va debajo, en
// pequeño, para quien lo imprime o por si la dirección cambia (decisión 4 de Rubén, 10/12).
interface Paso { app: string; antes?: string; enlace?: { url: string; texto: string }[]; ruta: string[]; nota?: string }
interface Apartado { titulo: string; porque: string; parrafos: string[]; pregunta?: string; lista?: Paso[]; despues?: string[] }
interface Campo { id: string; etiqueta: string }
interface Pdf {
  titulo: string; antetitulo: string; subtitulo: string; comprobado: string;
  carta: string[]; saludo: string; nombre: string; cargo: string;
  indiceTitulo: string; indiceFicha: string; hecho: string;
  apartados: Apartado[];
  cierreTitulo: string; cierre: string; boton: string;
  ficha: { titulo: string; entrada: string; aviso: string; bloques: { titulo: string; campos: Campo[] }[]; actualizada: string; charla: string; charlaEnlace: string; privacidad: string };
  pie: string;
}

const RESERVA = 'https://reservas.teselarsoftware.com/teselarsoftware?o=web&d=PDF%20Cuando%20algo%20falla';
const RAIZ = join(import.meta.dir, '..');

const PDFS: Partial<Record<Lng, Pdf>> = {
  es: {
    titulo: 'Cuando algo falla',
    antetitulo: 'Guía para tu negocio',
    subtitulo: 'Cómo arreglar cada «no» de tu comprobación',
    comprobado: 'Pasos comprobados en la ayuda oficial de cada servicio · diciembre de 2026',
    carta: [
      'En esta guía tienes los pasos para arreglar cada «no» de tu comprobación, sacados de la ayuda oficial de cada servicio. Los menús cambian de vez en cuando: si alguno ya no se llama igual, búscalo en la ayuda de ese servicio.',
      'Cada apartado se lee por separado. Empieza por tus «no» y guarda el resto para cuando cambie algo: un empleado nuevo, otra web, otro móvil.',
      'Al final hay una ficha para apuntar dónde está cada cosa. Es opcional, pero el día que algo falle te ahorra tener que buscar.',
      'Soy Rubén, de Teselar Software: ayudo a negocios de la zona a quitarse trabajo repetitivo, como citas, avisos, fichajes, papeles o lo que se lleve en libretas y WhatsApp sueltos.',
      'Si te atascas en algún paso, contesta al correo con el que te llegó esta guía.',
    ],
    saludo: 'Un saludo,',
    nombre: 'Rubén Reyes',
    cargo: 'Teselar Software · Lloret de Mar',
    indiceTitulo: 'En esta guía',
    indiceFicha: 'Para guardar: tu ficha de emergencia',
    hecho: 'Hecho el',
    apartados: [
      {
        titulo: 'La copia de seguridad',
        porque: 'Muchas copias se hacen solas y nadie las abre nunca. Una copia que no has recuperado puede estar vacía, a medias o ser de otra carpeta, y eso se descubre el día que hace falta.',
        parrafos: [
          'Si no tienes, elige una (Google Drive, OneDrive o iCloud) y guarda ahí lo del negocio. Si lo importante está dentro de un programa (de gestión, de facturas o de citas), pregúntale a quien te lo vende si hace copia, dónde la guarda y cómo se recupera.',
          'Si guardas datos de salud, por ejemplo de pacientes, pregunta antes de subirlos a una nube a quien te lleve la protección de datos: la ley les da una protección especial. Si no tienes a nadie que te lo lleve, mientras lo aclaras guarda la copia en un disco tuyo, no en una nube.',
          'Para probarla, busca en ella un archivo de hace un mes y ábrelo. Y si borras algo sin querer, así se recupera:',
        ],
        lista: [
          { app: 'Google Drive', ruta: ['drive.google.com', 'Papelera', 'botón derecho sobre el archivo', 'Restaurar'], nota: 'Se guarda 30 días.' },
          { app: 'OneDrive', ruta: ['onedrive.com', 'Papelera de reciclaje', 'marca el archivo', 'Restaurar'], nota: 'Se guarda 30 días en las cuentas personales y 93 en las de trabajo.' },
          { app: 'iCloud', ruta: ['icloud.com/iclouddrive', 'Eliminado recientemente', 'Recuperar'], nota: 'Se guarda 30 días.' },
        ],
        despues: ['Ojo: si se borra algo de Drive, OneDrive o iCloud, solo se queda en la papelera el tiempo que pone arriba. Por eso, lo importante guárdalo también en otro sitio, como un disco o otra cuenta.'],
      },
      {
        titulo: 'El aviso si la web se cae',
        porque: 'Si nadie vigila tu web, lo normal es que el primero en verla caída sea un cliente.',
        parrafos: ['Pregúntale a quien te lleva la web:'],
        pregunta: '«Si se cae, ¿a quién le llega el aviso y qué haces?»',
        despues: ['Si no la lleva nadie, hay vigilantes gratuitos como UptimeRobot: en su plan gratuito comprueba la web cada 5 minutos y avisa por correo. Está en inglés; creas un vigilante con la dirección de tu web.'],
      },
      {
        titulo: 'Los accesos de quien ya no está',
        porque: 'Un empleado, o quien te hizo la web o te llevaba las redes: si nadie cambia las contraseñas, sigue pudiendo entrar.',
        parrafos: ['Haz la lista de dónde entraba: correo, Instagram, la web, el banco, tu programa de facturas. Cambia primero la contraseña del correo. Después cierra sus sesiones:'],
        lista: [
          { app: 'Google', enlace: [{ url: 'https://myaccount.google.com/device-activity', texto: 'Abrir Tus dispositivos' }], ruta: ['Cuenta de Google', 'Seguridad e inicio de sesión', 'Tus dispositivos', 'Gestionar todos los dispositivos', 'elige el dispositivo', 'Cerrar sesión'] },
          { app: 'Instagram', ruta: ['Configuración', 'Centro de cuentas', 'Contraseña y seguridad', 'Dónde has iniciado sesión', 'tu cuenta', 'Selecciona los dispositivos para cerrar sesión', 'Cerrar sesión'] },
          { app: 'Microsoft', enlace: [{ url: 'https://account.microsoft.com/security', texto: 'Abrir la seguridad de tu cuenta' }], ruta: ['account.microsoft.com/security', 'Cerrar sesión en todas partes'], nota: 'Puede tardar hasta 24 horas.' },
        ],
        despues: ['Si entraba con su propio usuario en la web o en tu programa, bórralo. Si el dominio o la web están a nombre de otra persona, pídele que los pase al tuyo.'],
      },
      {
        titulo: 'El correo, si pierdes el móvil',
        porque: 'Con el correo se recuperan casi todas las demás cuentas. Si el teléfono o el correo de recuperación ya no son tuyos, perder el móvil te puede dejar fuera.',
        parrafos: ['Mira que el teléfono y el correo de recuperación sean tuyos y estén al día:'],
        lista: [
          { app: 'Google', enlace: [{ url: 'https://myaccount.google.com/signinoptions/rescuephone', texto: 'Teléfono de recuperación' }, { url: 'https://myaccount.google.com/recovery/email', texto: 'Correo de recuperación' }], ruta: ['Seguridad e inicio de sesión', 'Cómo inicias sesión en Google', 'Teléfono de recuperación y Correo de recuperación', 'Editar'], nota: 'Los cambios pueden tardar hasta 7 días.' },
          { app: 'Microsoft', enlace: [{ url: 'https://account.microsoft.com/security', texto: 'Abrir la seguridad de tu cuenta' }], ruta: ['account.microsoft.com/security', 'Administrar cómo inicio sesión', 'Agregar una nueva forma de iniciar sesión o comprobación'] },
        ],
      },
      {
        titulo: 'La copia de WhatsApp',
        porque: 'Las conversaciones con tus clientes y los grupos con tu equipo están en el móvil. Si no hay copia automática, un móvil perdido se las lleva.',
        parrafos: ['Vale igual para WhatsApp y WhatsApp Business. Si nunca has activado la copia, empieza por el primer paso; luego, elige cada cuánto se hace según tu móvil:'],
        lista: [
          { app: 'Primero', ruta: ['Ajustes', 'Chats', 'Copia de seguridad', 'Copia de seguridad en la nube', 'Activar copias de seguridad'], nota: 'Igual en Android y en iPhone.' },
          { app: 'Luego, en Android', ruta: ['Ajustes', 'Chats', 'Copia de seguridad', 'Copias de seguridad automáticas', 'Diario'] },
          { app: 'Luego, en iPhone', ruta: ['Ajustes', 'Chats', 'Copia de seguridad', 'Copia automática', 'la frecuencia que quieras'], nota: 'Para hacer una ahora, Realizar copia ahora.' },
        ],
        despues: ['La copia guarda tus chats, también los de grupo, con sus fotos y archivos. Los vídeos, solo si activas «Incluir vídeos en los chats». En la misma pantalla se ve la fecha de la última copia.', 'Si hablas con pacientes por WhatsApp, lo de los datos de salud del apartado 1 vale también para esta copia.'],
      },
    ],
    // La charla, para lo que de verdad sirve (Rubén, 10/12, A): los dolores de los siete sectores de la demo, sin cifras.
    cierreTitulo: '¿Y lo que te quita tiempo cada semana?',
    cierre: 'Avisos y técnicos que se cruzan, horas que no llegan a la factura, presupuestos a mano, citas y recordatorios por WhatsApp, contactos que entran por varios sitios… En una charla gratuita de 30 minutos lo miramos y te digo qué se puede quitar de en medio. Si lo que tienes ya te sirve, también te lo digo.',
    boton: 'Reservar la charla gratuita',
    ficha: {
      titulo: 'Para guardar: tu ficha de emergencia',
      entrada: 'Unos minutos ahora te ahorran buscar el día que haga falta. Se puede rellenar aquí mismo o imprimir.',
      aviso: 'No apuntes contraseñas en esta ficha.',
      bloques: [
        { titulo: 'La copia de seguridad', campos: [{ id: 'copia_donde', etiqueta: 'Dónde está (servicio y cuenta)' }, { id: 'copia_probada', etiqueta: 'La probé por última vez el' }, { id: 'copia_programa', etiqueta: 'La copia de mi programa (quién la hace y dónde)' }] },
        { titulo: 'El aviso si la web se cae', campos: [{ id: 'aviso_quien', etiqueta: 'El aviso le llega a' }, { id: 'web_quien', etiqueta: 'Quién lleva la web (nombre y teléfono)' }] },
        {
          titulo: 'Quién tiene acceso a…',
          campos: [
            { id: 'acceso_correo', etiqueta: 'El correo' },
            { id: 'acceso_redes', etiqueta: 'Instagram y las redes' },
            { id: 'acceso_web', etiqueta: 'La web y el dominio' },
            { id: 'acceso_banco', etiqueta: 'El banco' },
            { id: 'acceso_facturas', etiqueta: 'El programa de facturas' },
          ],
        },
        { titulo: 'El correo, si pierdes el móvil', campos: [{ id: 'rec_telefono', etiqueta: 'Teléfono de recuperación' }, { id: 'rec_correo', etiqueta: 'Correo de recuperación' }] },
        { titulo: 'La copia de WhatsApp', campos: [{ id: 'whatsapp_copia', etiqueta: 'Fecha de la última copia' }] },
      ],
      actualizada: 'Ficha actualizada el',
      charla: 'Si te atascas con algo, lo miramos juntos en la charla gratuita.',
      privacidad: 'Tu correo solo lo usamos para mandarte lo que pediste y contestarte. Si quieres que lo borremos, escribe a info@teselarsoftware.com.',
      charlaEnlace: 'Reservar',
    },
    pie: 'teselarsoftware.com',
  },
};

const B64 = (f: string) => readFileSync(join(RAIZ, f)).toString('base64');
const ISOTIPO = readFileSync(join(RAIZ, '..', 'marca', 'teselar-isotipo.svg'), 'utf8').replace(/<title>.*?<\/title>/, '').replace(/<!--.*?-->/s, '');
const FOTO = B64('public/colaboradores/ruben.jpg');

// El mosaico grande de la portada: las teselas del isotipo, apagadas, y la que falta en cian encajando.
const MOSAICO = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" opacity="0.07">
${[25, 49, 73].flatMap((y) => [25, 49, 73].map((x) => (x === 73 && y === 73 ? '' : `<rect x="${x}" y="${y}" width="22" height="22" rx="4"/>`))).join('')}
</g><rect x="73" y="73" width="22" height="22" rx="4" fill="#00BFA5" opacity="0.9" transform="translate(5 5) rotate(-12 84 84)"/></svg>`;

// Space Grotesk local (fuente variable, 300-700), incrustada: sin red, el render no depende de Google Fonts.
const FUENTE = readFileSync(join(process.env.HOME!, '.local/share/fonts/teselar/SpaceGrotesk.ttf')).toString('base64');
const FUENTES = `<style>@font-face { font-family: 'Space Grotesk'; src: url(data:font/ttf;base64,${FUENTE}) format('truetype'); font-weight: 300 700; }</style>`;

const BASE = `
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body { font-family: 'Space Grotesk', sans-serif; color: #0d1f2a; font-size: 10.5pt; line-height: 1.46; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  p { margin: 0 0 2.2mm; text-wrap: pretty; max-width: 150mm; }
  .ante { font-size: 8pt; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #0b5c4f; }
`;

function ruta(p: Paso): string {
  // La flecha va pegada al paso que la sigue, para que nunca quede sola al principio de una línea.
  const FLECHA = '<svg class="flecha" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 1.8 6.7 5 3.5 8.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const trozos = p.ruta.map((t, k) => `<span class="grupo">${k ? FLECHA : ''}<span class="miga">${t}</span></span>`).join('');
  return `<li class="paso"><span class="casilla"></span><div class="app">${p.app}</div><div>
    ${p.antes ? `<div class="antes">${p.antes}</div>` : ''}
    ${p.enlace ? `<div class="enlaces">${p.enlace.map((e) => `<a class="abrir" href="${e.url}">${e.texto}</a>`).join('')}</div>` : ''}
    <div class="ruta${p.enlace ? ' pequena' : ''}">${trozos}</div>
    ${p.nota ? `<div class="notapaso">${p.nota}</div>` : ''}
  </div></li>`;
}

function htmlGuia(lng: Lng, p: Pdf, soloPortada: boolean): string {
  const indice = p.apartados
    .map((a, i) => `<li><span class="in">${i + 1}</span><span>${a.titulo}</span></li>`)
    .join('') + `<li class="inficha"><span class="in">·</span><span>${p.indiceFicha}</span></li>`;
  const apartados = p.apartados
    .map(
      (a, i) => `
    <section class="apartado${i === 2 || i === 4 ? ' nueva' : ''}">
      <div class="junto">
        <div class="cab"><span class="num">${String(i + 1)}</span><h2>${a.titulo}</h2><div class="hecho"><span class="casilla"></span>${p.hecho} <span class="raya"></span></div></div>
        <p class="porque">${a.porque}</p>
        ${a.parrafos.map((t) => `<p>${t}</p>`).join('')}
        ${a.pregunta ? `<p class="pregunta">${a.pregunta}</p>` : ''}
      </div>
      ${a.lista ? `<ul class="pasos">${a.lista.map(ruta).join('')}</ul>` : ''}
      ${(a.despues ?? []).map((t) => `<p class="nota">${t}</p>`).join('')}
    </section>`,
    )
    .join('');
  return `<!doctype html><html lang="${lng}"><head><meta charset="utf-8"><title>${p.titulo}</title>${FUENTES}
<style>${BASE}
  @page { size: A4; margin: ${soloPortada ? '0' : '15mm 18mm 17mm'}; }
  .blanca { break-after: page; height: 10mm; }
  .portada { width: 210mm; height: 297mm; background: radial-gradient(120% 90% at 85% 100%, #0a4a6b 0%, #083C58 45%, #052638 100%); color: #fff; position: relative; overflow: hidden; break-after: page; }
  .portada .mosaico { position: absolute; width: 150mm; height: 150mm; right: -14mm; bottom: 26mm; }
  .portada .marca { position: absolute; top: 22mm; left: 22mm; display: flex; align-items: center; gap: 3.5mm; font-weight: 700; font-size: 11pt; letter-spacing: 0.01em; }
  .portada .marca svg { width: 11mm; height: 11mm; }
  .portada .texto { position: absolute; left: 22mm; right: 22mm; top: 92mm; }
  .portada .ante { color: #00BFA5; font-size: 9pt; letter-spacing: 0.22em; }
  .portada h1 { font-size: 50pt; line-height: 0.98; letter-spacing: -0.03em; margin: 6mm 0 7mm; font-weight: 700; }
  .portada .sub { font-size: 17pt; line-height: 1.3; font-weight: 400; color: rgba(255,255,255,0.86); max-width: 120mm; margin: 0; }
  .portada .comprobado { position: absolute; left: 22mm; bottom: 22mm; font-size: 8.5pt; color: rgba(255,255,255,0.7); max-width: 95mm; line-height: 1.5; }
  .portada .comprobado b { display: block; color: #fff; font-weight: 600; font-size: 9pt; margin-bottom: 1mm; }

  .carta { display: grid; grid-template-columns: 34mm 1fr; gap: 10mm; padding-top: 6mm; }
  .carta img { width: 34mm; height: 34mm; border-radius: 50%; object-fit: cover; }
  .carta .hola { font-size: 15pt; font-weight: 600; color: #083C58; margin-bottom: 4mm; }
  .carta p { font-size: 11pt; line-height: 1.6; color: #1d3444; }
  .carta .saludo { margin-top: 5mm; }
  .carta .nombre { font-size: 14pt; font-weight: 700; color: #083C58; margin: 1mm 0 0; letter-spacing: -0.01em; }
  .carta .cargo { font-size: 9pt; color: #557080; }
  .indice { margin-top: 16mm; border-top: 1px solid #d5e0e7; padding-top: 8mm; break-after: page; }
  .indice h3 { margin: 2mm 0 5mm; font-size: 16pt; color: #083C58; letter-spacing: -0.01em; }
  .indice ol { list-style: none; margin: 0; padding: 0; }
  .indice li { display: flex; gap: 6mm; align-items: baseline; padding: 3.2mm 0; border-bottom: 1px solid #e6edf1; font-size: 12pt; color: #0d1f2a; }
  .indice .in { width: 7mm; font-weight: 700; color: #0b5c4f; font-variant-numeric: tabular-nums; }
  .indice .inficha span:last-child { color: #33495a; }

  .apartado { padding: 0 0 5mm; margin-bottom: 6mm; border-bottom: 1px solid #d5e0e7; }
  .apartado.nueva { break-before: page; }
  .apartado:has(+ .apartado.nueva), .apartado:has(+ .cierre) { border-bottom: 0; }
  .junto { break-inside: avoid; }
  p { orphans: 3; widows: 3; }
  .apartado:last-of-type { border-bottom: 0; }
  .cab { display: flex; align-items: baseline; gap: 5mm; margin-bottom: 3.5mm; }
  .num { font-size: 26pt; font-weight: 700; color: #0b5c4f; line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  h2 { font-size: 18pt; margin: 0; color: #083C58; letter-spacing: -0.015em; line-height: 1.15; }
  .porque { font-size: 12pt; line-height: 1.45; font-weight: 500; color: #083C58; margin: 0 0 4mm; max-width: 150mm; }
  .pregunta { font-size: 13pt; font-weight: 500; color: #083C58; margin: 1mm 0 4mm; }
  .pasos { list-style: none; margin: 2mm 0 3.5mm; padding: 0; }
  .paso { display: grid; grid-template-columns: 5.5mm 25mm 1fr; gap: 0 3mm; padding: 2.8mm 0; border-top: 1px solid #dbe5eb; break-inside: avoid; }
  .paso:last-child { border-bottom: 1px solid #dbe5eb; }
  .casilla { display: inline-block; width: 4mm; height: 4mm; border: 1.3px solid #7c95a4; border-radius: 1mm; margin-top: 0.6mm; }
  .app { font-weight: 700; color: #083C58; font-size: 10pt; line-height: 1.35; padding-top: 0.4mm; }
  .antes { font-size: 9.5pt; color: #33495a; margin-bottom: 1mm; }
  .ruta { display: flex; flex-wrap: wrap; align-items: center; gap: 1.2mm 1.4mm; font-size: 9.2pt; }
  .miga { background: #eef3f6; color: #0d2a3a; padding: 0.7mm 2.2mm; border-radius: 1.4mm; white-space: nowrap; }
  .flecha { color: #0b5c4f; width: 2.6mm; height: 2.6mm; flex: none; }
  .grupo { display: inline-flex; align-items: center; gap: 1.4mm; }
  .enlaces { display: flex; flex-wrap: wrap; gap: 1.6mm; margin-bottom: 1.6mm; }
  .abrir { background: #083C58; color: #fff; text-decoration: none; font-weight: 600; font-size: 9.2pt; padding: 1mm 3mm; border-radius: 1.6mm; }
  .ruta.pequena { font-size: 8pt; }
  .ruta.pequena .miga { background: transparent; padding: 0; color: #557080; }
  .notapaso { font-size: 9pt; color: #557080; margin-top: 1.4mm; }
  .nota { color: #33495a; }
  .hecho { display: flex; align-items: center; gap: 2.5mm; margin-left: auto; font-size: 8.5pt; color: #557080; align-self: center; }
  .hecho .casilla { margin-top: 0; }
  .hecho .raya { display: inline-block; width: 24mm; border-bottom: 1px solid #9fb3bf; height: 3.5mm; }

  .cierre { margin-top: 6mm; padding: 7mm; background: #083C58; color: #fff; border-radius: 4mm; display: grid; grid-template-columns: 16mm 1fr; align-items: start; gap: 6mm; break-inside: avoid; }
  .cierre div { display: grid; gap: 3mm; justify-items: start; }
  .cierretit { margin: 0; font-size: 15pt; letter-spacing: -0.01em; line-height: 1.2; }
  .cierre a { margin-top: 1.5mm; }
  .cierre img { width: 16mm; height: 16mm; border-radius: 50%; object-fit: cover; border: 1.5px solid rgba(255,255,255,0.5); }
  .cierre p { margin: 0; font-size: 11pt; font-weight: 400; line-height: 1.5; color: rgba(255,255,255,0.9); }
  .cierre a { background: #00BFA5; color: #031622; font-weight: 700; text-decoration: none; padding: 3.2mm 5mm; border-radius: 2.5mm; white-space: nowrap; font-size: 10pt; }
</style></head><body>
  ${soloPortada ? `<div class="portada">
    <div class="mosaico">${MOSAICO}</div>
    <div class="marca">${ISOTIPO}Teselar Software</div>
    <div class="texto">
      <div class="ante">${p.antetitulo}</div>
      <h1>${p.titulo}</h1>
      <p class="sub">${p.subtitulo}</p>
    </div>
    <div class="comprobado"><b>${p.pie}</b>${p.comprobado}</div>
  </div>` : `<div class="blanca"></div>
  <div class="carta">
    <img src="data:image/jpeg;base64,${FOTO}" alt="">
    <div>
      <div class="hola">Hola:</div>
      ${p.carta.map((t) => `<p>${t}</p>`).join('')}
      <p class="saludo">${p.saludo}</p>
      <p class="nombre">${p.nombre}</p>
      <p class="cargo">${p.cargo}</p>
    </div>
  </div>
  <div class="indice"><h3>${p.indiceTitulo}</h3><ol>${indice}</ol></div>
  ${apartados}
  <div class="cierre"><img src="data:image/jpeg;base64,${FOTO}" alt=""><div><h3 class="cierretit">${p.cierreTitulo}</h3><p>${p.cierre}</p><a href="${RESERVA}">${p.boton}</a></div></div>`}
</body></html>`;
}

function htmlFicha(lng: Lng, p: Pdf, numero: string): string {
  const f = p.ficha;
  const bloques = f.bloques
    .map(
      (b) => `<div class="bloque"><h4>${b.titulo}</h4>${b.campos
        .map((c) => `<div class="campo"><label>${c.etiqueta}</label><div class="caja" data-campo="${c.id}"></div></div>`)
        .join('')}</div>`,
    )
    .join('');
  return `<!doctype html><html lang="${lng}"><head><meta charset="utf-8">${FUENTES}<style>${BASE}
  @page { size: A4; margin: 0; }
  .hoja { width: 210mm; height: 297mm; padding: 16mm 18mm 0; position: relative; }
  h3 { font-size: 22pt; color: #083C58; margin: 1.5mm 0 2mm; letter-spacing: -0.02em; }
  .entrada { color: #33495a; margin: 0 0 1mm; }
  .aviso { font-size: 9pt; font-weight: 600; color: #0b5c4f; margin: 0 0 5mm; }
  .bloque { border-top: 1px solid #d5e0e7; padding: 3mm 0 1mm; }
  h4 { margin: 0 0 1.8mm; font-size: 10.5pt; color: #083C58; }
  .campo { display: grid; grid-template-columns: 62mm 1fr; align-items: center; gap: 4mm; margin-bottom: 1.6mm; }
  label { font-size: 9.2pt; color: #33495a; }
  .caja { height: 7.2mm; } /* la caja la dibuja el campo del PDF (borde y fondo), para que no se vea doble */
  .pie { position: absolute; left: 18mm; right: 18mm; bottom: 9mm; display: flex; justify-content: space-between; font-size: 7.5pt; color: #566a76; }
  .charla { margin-top: 4mm; display: flex; justify-content: space-between; align-items: center; background: #083C58; color: #fff; border-radius: 3mm; padding: 4mm 5mm; font-size: 10pt; font-weight: 500; }
  .privacidad { font-size: 8pt; color: #566a76; margin-top: 3mm; max-width: none; }
  .charla a { color: #031622; background: #00BFA5; text-decoration: none; font-weight: 700; padding: 2mm 4mm; border-radius: 2mm; }
</style></head><body><div class="hoja">
  <h3>${f.titulo}</h3>
  <p class="entrada">${f.entrada}</p>
  <p class="aviso">${f.aviso}</p>
  ${bloques}
  <div class="bloque"><div class="campo"><label><b>${f.actualizada}</b></label><div class="caja" data-campo="actualizada"></div></div></div>
  <div class="charla"><span>${f.charla}</span><a href="${RESERVA}">${f.charlaEnlace}</a></div>
  <p class="privacidad">${f.privacidad}</p>
  <div class="pie"><span>Teselar Software · ${p.titulo}</span><span>${numero}</span></div>
</div></body></html>`;
}

const idiomas = (process.argv[2] ? [process.argv[2]] : Object.keys(PDFS)) as Lng[];
const carpeta = process.env.SALIDA ?? join(RAIZ, 'public', 'pdfs');
mkdirSync(carpeta, { recursive: true });
const navegador = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new' });
try {
  for (const lng of idiomas) {
    const p = PDFS[lng];
    if (!p) throw new Error(`No hay textos para «${lng}» todavía`);
    const pag = await navegador.newPage();
    // HTML=<carpeta>: deja también el HTML de cada pieza, para pasarle el detector de Impeccable.
    if (process.env.HTML) for (const [n, h] of [['portada', htmlGuia(lng, p, true)], ['cuerpo', htmlGuia(lng, p, false)], ['ficha', htmlFicha(lng, p, '6')]] as const) writeFileSync(join(process.env.HTML, `${lng}-${n}.html`), h);
    await pag.setContent(htmlGuia(lng, p, true), { waitUntil: 'load' });
    await pag.evaluate(() => document.fonts.ready);
    const portada = await pag.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    await pag.setContent(htmlGuia(lng, p, false), { waitUntil: 'load' });
    await pag.evaluate(() => document.fonts.ready);
    const guia = await pag.pdf({
      format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font-family:'Space Grotesk',sans-serif;font-size:7.5pt;color:#566a76;padding:0 18mm;display:flex;justify-content:space-between"><span>Teselar Software · ${p.titulo}</span><span class="pageNumber"></span></div>`,
    });
    const docGuia = await PDFDocument.load(guia);
    // La primera hoja del cuerpo está en blanco a propósito, para que la numeración empiece en 2: no se copia.
    const cuerpo = docGuia.getPageIndices().slice(1);
    const total = cuerpo.length + 2;

    await pag.setContent(htmlFicha(lng, p, String(total)), { waitUntil: 'load' });
    await pag.evaluate(() => document.fonts.ready);
    // Dónde está cada caja, en puntos PDF (1 px CSS = 0,75 pt; el origen del PDF está abajo).
    const cajas: { id: string; x: number; y: number; w: number; h: number }[] = await pag.evaluate(() =>
      [...document.querySelectorAll('[data-campo]')].map((e) => {
        const r = (e as HTMLElement).getBoundingClientRect();
        return { id: (e as HTMLElement).dataset.campo!, x: r.left, y: r.top, w: r.width, h: r.height };
      }),
    );
    const ficha = await pag.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    await pag.close();

    const doc = await PDFDocument.create();
    const docPortada = await PDFDocument.load(portada);
    for (const pg of await doc.copyPages(docPortada, [0])) doc.addPage(pg);
    for (const pg of await doc.copyPages(docGuia, cuerpo)) doc.addPage(pg);
    const docFicha = await PDFDocument.load(ficha);
    const [hojaFicha] = await doc.copyPages(docFicha, [0]);
    doc.addPage(hojaFicha);

    const form = doc.getForm();
    const fuente = await doc.embedFont(StandardFonts.Helvetica);
    const altoPt = hojaFicha.getHeight();
    for (const c of cajas) {
      const campo = form.createTextField(`ficha.${c.id}`);
      campo.addToPage(hojaFicha, {
        // pdf-lib pone borde negro y fondo blanco si no se le dan: el campo lleva los mismos colores que la caja del HTML.
        x: c.x * 0.75, y: altoPt - (c.y + c.h) * 0.75, width: c.w * 0.75, height: c.h * 0.75,
        borderWidth: 0.75, borderColor: rgb(0.788, 0.839, 0.871), backgroundColor: rgb(0.969, 0.98, 0.984),
        textColor: rgb(0.03, 0.235, 0.345), font: fuente,
      });
      campo.setFontSize(10);
    }
    form.updateFieldAppearances(fuente);

    // Metadatos limpios: sin «HeadlessChrome» ni nada que diga cómo se hizo.
    doc.setTitle(`${p.titulo} · ${p.subtitulo}`);
    doc.setAuthor('Teselar Software');
    doc.setCreator('Teselar Software');
    doc.setProducer('Teselar Software');
    doc.setSubject(p.subtitulo);
    doc.setLanguage(lng);
    doc.setKeywords([]);
    const salida = join(carpeta, `cuando-algo-falla-${lng}.pdf`);
    writeFileSync(salida, await doc.save());
    console.log(salida, total, 'páginas');
  }
} finally {
  await navegador.close();
}
