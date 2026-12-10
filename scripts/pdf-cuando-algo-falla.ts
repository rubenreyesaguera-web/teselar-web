// Genera los tres PDF de «Cuando algo falla» («Cómo arreglar cada "no"») en public/pdfs/, con una sola plantilla y los
// textos de cada idioma (R4, Rubén, 2/12/2026). Textos: docs/recursos/cuando-algo-falla.{es,ca,en}.md, con los pasos
// comprobados en la ayuda oficial de cada servicio el 2/12/2026. Claro para poder imprimirlo; colores de marca de las
// propuestas (Brand_Identity, 2/12): números en #0b5c4f, azul de marca #083C58 para destacar, cian solo de adorno.
// En el texto y en los metadatos no hay rastro de con qué se hizo (CLAUDE.md de TESELAR).
//
//   bun scripts/pdf-cuando-algo-falla.ts            # los tres
//   bun scripts/pdf-cuando-algo-falla.ts es         # uno
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');

type Lng = 'es' | 'ca' | 'en';
interface Apartado { titulo: string; parrafos: string[]; pasos?: string[]; despues?: string[] }
interface Pdf { titulo: string; subtitulo: string; entrada: string; apartados: Apartado[]; cierre: string; boton: string; firma: string; pie: string }

const RESERVA = 'https://reservas.teselarsoftware.com/teselarsoftware?o=web&d=PDF%20Cuando%20algo%20falla';
const FECHA = { es: '2 de diciembre de 2026', ca: '2 de desembre de 2026', en: '2 December 2026' };

const PDFS: Record<Lng, Pdf> = {
  es: {
    titulo: 'Cuando algo falla',
    subtitulo: 'Cómo arreglar cada «no»',
    entrada: `Un apartado por pregunta. Los pasos son los de la ayuda oficial de cada servicio, comprobados el ${FECHA.es}. Si un menú ha cambiado de nombre, busca el mismo en su ayuda.`,
    apartados: [
      {
        titulo: 'La copia',
        parrafos: ['Si no tienes, elige una (Google Drive, OneDrive o iCloud) y guarda ahí lo del negocio. Para probarla, borra un archivo que no te importe y recupéralo:'],
        pasos: [
          '<b>Google Drive:</b> drive.google.com → Papelera → botón derecho sobre el archivo → Restaurar. Se guarda 30 días.',
          '<b>OneDrive:</b> onedrive.com → Papelera de reciclaje → marca el archivo → Restaurar. Se guarda 30 días en las cuentas personales y 93 en las de trabajo.',
          '<b>iCloud:</b> icloud.com/iclouddrive → Eliminado recientemente → Recuperar. Se guarda 30 días.',
        ],
        despues: ['La papelera no es una copia: pasados 30 días, lo borrado no vuelve. Lo importante, guárdalo también en otro sitio, como un disco o otra cuenta.'],
      },
      {
        titulo: 'El aviso',
        parrafos: [
          'Pregúntale a quien te lleva la web: «Si se cae, ¿a quién le llega el aviso y qué haces?».',
          'Si no la lleva nadie, hay vigilantes gratuitos como UptimeRobot: en su plan gratuito comprueba la web cada 5 minutos y avisa por correo. Está en inglés; creas un vigilante con la dirección de tu web.',
        ],
      },
      {
        titulo: 'Los accesos',
        parrafos: ['Haz la lista de dónde entraba: correo, Instagram, la web, el banco, tu programa de facturas. Cambia primero la contraseña del correo. Después cierra sus sesiones:'],
        pasos: [
          '<b>Google:</b> Cuenta de Google → Seguridad e inicio de sesión → Tus dispositivos → Gestionar todos los dispositivos → elige el dispositivo → Cerrar sesión.',
          '<b>Instagram:</b> Configuración → Centro de cuentas → Contraseña y seguridad → Dónde has iniciado sesión → tu cuenta → Selecciona los dispositivos para cerrar sesión → Cerrar sesión.',
          '<b>Microsoft:</b> en el panel de seguridad de tu cuenta, Cerrar sesión en todas partes. Puede tardar hasta 24 horas.',
        ],
        despues: ['Si entraba con su propio usuario en la web o en tu programa, bórralo. Si el dominio o la web están a nombre de otra persona, pídele que los pase al tuyo.'],
      },
      {
        titulo: 'El correo, si pierdes el móvil',
        parrafos: [],
        pasos: [
          '<b>Google:</b> Seguridad e inicio de sesión → Cómo inicias sesión en Google → Teléfono de recuperación y Correo de recuperación → Editar. Los cambios pueden tardar hasta 7 días.',
          '<b>Microsoft:</b> account.microsoft.com/security → Administrar cómo inicio sesión → Agregar una nueva forma de iniciar sesión o comprobación.',
        ],
      },
      {
        titulo: 'WhatsApp',
        parrafos: [],
        pasos: [
          '<b>Android:</b> Ajustes → Chats → Copia de seguridad → Copias de seguridad automáticas → Diario.',
          '<b>iPhone:</b> Ajustes → Chats → Copia de seguridad → Copia automática → la frecuencia que quieras. Para hacer una ahora, Realizar copia ahora.',
        ],
        despues: ['En la misma pantalla se ve la fecha de la última copia. En WhatsApp Business es el mismo camino: Ajustes → Chats → Copia de seguridad.'],
      },
    ],
    cierre: 'Si prefieres no hacerlo solo, lo miramos juntos por videollamada: una charla gratuita de 30 minutos.',
    boton: 'Reservar la charla gratuita',
    firma: 'Rubén Reyes · Teselar Software · Lloret de Mar',
    pie: 'teselarsoftware.com',
  },
  ca: {
    titulo: 'Quan alguna cosa falla',
    subtitulo: 'Com arreglar cada «no»',
    entrada: `Un apartat per pregunta. Els passos són els de l’ajuda oficial de cada servei, comprovats el ${FECHA.ca}. Si un menú ha canviat de nom, busca’l a la seva ajuda.`,
    apartados: [
      {
        titulo: 'La còpia',
        parrafos: ['Si no en tens, tria’n una (Google Drive, OneDrive o iCloud) i desa-hi les coses del negoci. Per provar-la, esborra un arxiu que no t’importi i recupera’l:'],
        pasos: [
          '<b>Google Drive:</b> drive.google.com → Paperera → botó dret sobre el fitxer → Restaura. Es guarda 30 dies.',
          '<b>OneDrive:</b> onedrive.com → Papelera de reciclaje → marca l’arxiu → Restaurar. Es guarda 30 dies als comptes personals i 93 als de feina.',
          '<b>iCloud:</b> icloud.com/iclouddrive → Eliminat recentment → Recuperar. Es guarda 30 dies.',
        ],
        despues: ['La paperera no és una còpia: passats 30 dies, el que has esborrat no torna. El que sigui important, guarda-ho també en un altre lloc, com un disc o un altre compte.'],
      },
      {
        titulo: 'L’avís',
        parrafos: [
          'Pregunta a qui et porta la web: «Si cau, a qui li arriba l’avís i què fas?».',
          'Si no te la porta ningú, hi ha vigilants gratuïts com UptimeRobot: amb el pla gratuït comprova la web cada 5 minuts i avisa per correu. Està en anglès; hi crees un vigilant amb l’adreça de la teva web.',
        ],
      },
      {
        titulo: 'Els accessos',
        parrafos: ['Fes la llista d’on entrava: correu, Instagram, la web, el banc, el teu programa de factures. Canvia primer la contrasenya del correu. Després tanca-li les sessions:'],
        pasos: [
          '<b>Google:</b> Compte de Google → Seguretat i inici de sessió → Els teus dispositius → Gestiona tots els dispositius → tria el dispositiu → Tanca la sessió.',
          '<b>Instagram:</b> Configuración → Centro de cuentas → Contraseña y seguridad → Dónde has iniciado sesión → el teu compte → Selecciona los dispositivos para cerrar sesión → Cerrar sesión.',
          '<b>Microsoft:</b> al tauler de seguretat del teu compte, Cerrar sesión en todas partes. Pot trigar fins a 24 hores.',
        ],
        despues: ['Si entrava amb el seu propi usuari a la web o al teu programa, esborra’l. Si el domini o la web són a nom d’una altra persona, demana-li que els passi al teu.'],
      },
      {
        titulo: 'El correu, si perds el mòbil',
        parrafos: [],
        pasos: [
          '<b>Google:</b> Seguretat i inici de sessió → Com inicies la sessió a Google → Telèfon de recuperació i Adreça electrònica de recuperació → Edita. Els canvis poden trigar fins a 7 dies.',
          '<b>Microsoft:</b> account.microsoft.com/security → Administrar cómo inicio sesión → Agregar una nueva forma de iniciar sesión o comprobación.',
        ],
      },
      {
        titulo: 'WhatsApp',
        parrafos: [],
        pasos: [
          '<b>Android:</b> Ajustes → Chats → Copia de seguridad → Copias de seguridad automáticas → Diario.',
          '<b>iPhone:</b> Ajustes → Chats → Copia de seguridad → Copia automática → la freqüència que vulguis. Per fer-ne una ara, Realizar copia ahora.',
        ],
        despues: ['A la mateixa pantalla es veu la data de l’última còpia. A WhatsApp Business és el mateix camí: Ajustes → Chats → Copia de seguridad.'],
      },
    ],
    cierre: 'Si prefereixes no fer-ho sol, ho mirem junts per videotrucada: una xerrada gratuïta de 30 minuts.',
    boton: 'Reservar la xerrada gratuïta',
    firma: 'Rubén Reyes · Teselar Software · Lloret de Mar',
    pie: 'teselarsoftware.com',
  },
  en: {
    titulo: 'When something breaks',
    subtitulo: 'How to fix each “no”',
    entrada: `One section per question. The steps come from each service’s official help, checked on ${FECHA.en}. If a menu has been renamed, look for the same one in its help pages.`,
    apartados: [
      {
        titulo: 'The backup',
        parrafos: ['If you don’t have one, pick one (Google Drive, OneDrive or iCloud) and keep your business files there. To test it, delete a file you don’t mind losing and get it back:'],
        pasos: [
          '<b>Google Drive:</b> drive.google.com → Trash → right-click the file → Restore. Kept for 30 days.',
          '<b>OneDrive:</b> onedrive.com → Recycle bin → select the file → Restore. Kept for 30 days on personal accounts and 93 on work or school accounts.',
          '<b>iCloud:</b> icloud.com/iclouddrive → Recently Deleted → Recover. Kept for 30 days.',
        ],
        despues: ['The trash isn’t a backup: after 30 days, what you deleted is gone. Keep anything important somewhere else too, like a hard drive or another account.'],
      },
      {
        titulo: 'The alert',
        parrafos: [
          'Ask whoever runs your website: “If it goes down, who gets the alert and what do you do?”.',
          'If nobody runs it, there are free monitors like UptimeRobot: on its free plan it checks your website every 5 minutes and sends an email alert. You create a monitor with your website’s address.',
        ],
      },
      {
        titulo: 'Access',
        parrafos: ['List everywhere they could get in: email, Instagram, the website, the bank, your invoicing software. Change the email password first. Then sign them out:'],
        pasos: [
          '<b>Google:</b> Google Account → Security &amp; sign-in → Your devices → Manage all devices → choose the device → Sign out.',
          '<b>Instagram:</b> Settings → Accounts Center → Password and security → Where you’re logged in → your account → Select devices to log out → Log out.',
          '<b>Microsoft:</b> on your account’s security dashboard, Sign out everywhere. It can take up to 24 hours.',
        ],
        despues: ['If they used their own user on your website or software, delete it. If the domain or the website are in someone else’s name, ask them to transfer them to yours.'],
      },
      {
        titulo: 'Your email, if you lose your phone',
        parrafos: [],
        pasos: [
          '<b>Google:</b> Security &amp; sign-in → How you sign in to Google → Recovery phone and Recovery email → Edit. Changes to the phone can take up to 7 days.',
          '<b>Microsoft:</b> account.microsoft.com/security → Manage how I sign in → Add a new way to sign in or verify.',
        ],
      },
      {
        titulo: 'WhatsApp',
        parrafos: [],
        pasos: [
          '<b>Android:</b> Settings → Chats → Chat backup → Automatic backups → daily.',
          '<b>iPhone:</b> Settings → Chats → Chat backup → Auto backup → the frequency you want. To make one now, Back up now.',
        ],
        despues: ['The date of the last backup is on the same screen. In WhatsApp Business it’s the same path.'],
      },
    ],
    cierre: 'If you’d rather not do it alone, we can go through it together over video: a free 30-minute intro call.',
    boton: 'Book a free intro call',
    firma: 'Rubén Reyes · Teselar Software · Lloret de Mar',
    pie: 'teselarsoftware.com',
  },
};

function html(lng: Lng): string {
  const p = PDFS[lng];
  const logo = readFileSync(join(import.meta.dir, '..', 'public', 'logo.jpeg')).toString('base64');
  const apartados = p.apartados
    .map(
      (a, i) => `
    <section class="apartado">
      <div class="num">${i + 1}</div>
      <div>
        <h2>${a.titulo}</h2>
        ${a.parrafos.map((t) => `<p>${t}</p>`).join('')}
        ${a.pasos ? `<ul>${a.pasos.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
        ${(a.despues ?? []).map((t) => `<p class="nota">${t}</p>`).join('')}
      </div>
    </section>`,
    )
    .join('');
  return `<!doctype html><html lang="${lng}"><head><meta charset="utf-8"><title>${p.titulo} · ${p.subtitulo} · Teselar Software</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=block" rel="stylesheet">
<style>
  @page { size: A4; margin: 16mm 16mm 18mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Space Grotesk', sans-serif; color: #0d1f2a; font-size: 10.5pt; line-height: 1.5; }
  header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 6mm; border-bottom: 2px solid #00BFA5; margin-bottom: 7mm; }
  header img { width: 13mm; height: 13mm; border-radius: 50%; }
  header .marca { font-weight: 700; color: #083C58; letter-spacing: 0.01em; display: flex; align-items: center; gap: 3mm; font-size: 11pt; }
  h1 { font-size: 30pt; line-height: 1.02; margin: 0 0 2mm; color: #083C58; letter-spacing: -0.02em; }
  .sub { font-size: 15pt; font-weight: 500; color: #0b5c4f; margin: 0 0 5mm; }
  .entrada { font-size: 10.5pt; color: #33495a; max-width: 150mm; margin: 0 0 8mm; }
  .apartado { display: grid; grid-template-columns: 13mm 1fr; gap: 4mm; padding: 5mm 0; border-top: 1px solid #d9e3ea; break-inside: avoid; }
  .num { font-size: 24pt; font-weight: 700; line-height: 1; color: #0b5c4f; }
  h2 { font-size: 13.5pt; margin: 0.5mm 0 2mm; color: #083C58; }
  p { margin: 0 0 2mm; text-wrap: pretty; }
  ul { margin: 1mm 0 2.5mm; padding-left: 4.5mm; }
  li { margin: 0 0 1.6mm; text-wrap: pretty; }
  li b { color: #083C58; }
  .nota { color: #33495a; }
  .cierre { margin-top: 6mm; padding: 6mm; background: #083C58; color: #fff; border-radius: 4mm; display: flex; justify-content: space-between; align-items: center; gap: 6mm; break-inside: avoid; }
  .cierre p { margin: 0; font-size: 11.5pt; font-weight: 500; }
  .cierre a { flex-shrink: 0; background: #00BFA5; color: #031622; font-weight: 700; text-decoration: none; padding: 3mm 5mm; border-radius: 2.5mm; }
  .firma { margin-top: 4mm; font-size: 9pt; color: #33495a; }
</style></head><body>
  <header><span class="marca"><img src="data:image/jpeg;base64,${logo}" alt="">Teselar Software</span><span>${p.pie}</span></header>
  <h1>${p.titulo}</h1>
  <p class="sub">${p.subtitulo}</p>
  <p class="entrada">${p.entrada}</p>
  ${apartados}
  <div class="cierre"><p>${p.cierre}</p><a href="${RESERVA}">${p.boton}</a></div>
  <p class="firma">${p.firma}</p>
</body></html>`;
}

const idiomas = (process.argv[2] ? [process.argv[2]] : ['es', 'ca', 'en']) as Lng[];
const navegador = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new' });
try {
  for (const lng of idiomas) {
    const pagina = await navegador.newPage();
    await pagina.setContent(html(lng), { waitUntil: 'networkidle0' });
    await pagina.evaluate(() => document.fonts.ready);
    const pdf = await pagina.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate:
        '<div style="width:100%;font-family:sans-serif;font-size:7.5pt;color:#6b7f8c;padding:0 16mm;display:flex;justify-content:space-between"><span>Teselar Software</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
      margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' },
    });
    const salida = join(import.meta.dir, '..', 'public', 'pdfs', `cuando-algo-falla-${lng}.pdf`);
    // Metadatos limpios: sin «HeadlessChrome» ni nada que diga cómo se hizo.
    const doc = await PDFDocument.load(pdf);
    doc.setTitle(`${PDFS[lng].titulo} · ${PDFS[lng].subtitulo}`);
    doc.setAuthor('Teselar Software');
    doc.setCreator('Teselar Software');
    doc.setProducer('Teselar Software');
    doc.setSubject(PDFS[lng].subtitulo);
    doc.setLanguage(lng);
    doc.setKeywords([]);
    mkdirSync(join(import.meta.dir, '..', 'public', 'pdfs'), { recursive: true });
    writeFileSync(salida, await doc.save());
    console.log(salida);
    await pagina.close();
  }
} finally {
  await navegador.close();
}
