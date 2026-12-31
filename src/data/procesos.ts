// Los nueve procesos del programa de gestion a medida (08) y su precio (ADR-134 y su addenda del 31/12; textos en castellano
// aprobados por Ruben el 31/12). Se eligen en la auditoria: la web los ensena, no deja marcarlos. Minimo, tres.
import type { Locale } from '../i18n/dictionaries';

export const PRECIO_PROCESOS: Record<number, number> = {
  3: 5900, 4: 7570, 5: 9245, 6: 10915, 7: 12590, 8: 14260, 9: 15930,
};

export const euros = (n: number, lng: Locale) => String(n).replace(/\B(?=(\d{3})+$)/g, lng === 'en' ? ',' : '.') + (lng === 'en' ? '€' : ' €');

export interface Proceso { nombre: string; hace: string; acaba: string }

export const PROCESOS: Record<Locale, {
  titulo: string; intro: string; grupos: { nombre: string; procesos: Proceso[] }[];
  corto: string; cuanto: string; unidad: string; iva: string; siempre: string; decidir: string; dondeAcaba: string; una: string; unaTexto: string; unaEnlace: string;
}> = {
  es: {
    corto: 'Los procesos',
    titulo: 'Elige qué quieres quitarte de encima',
    intro: 'Lo que hoy llevas entre Excel, papel y WhatsApp, en un solo sitio. Hasta nueve procesos, combinados como quieras, a partir de tres.',
    grupos: [
      { nombre: 'Tus clientes', procesos: [
        { nombre: 'Contratos y vencimientos', hace: 'Te avisa antes de la fecha: un contrato que caduca, una cuota que se renueva o una revisión que toca.', acaba: 'Acaba cuando queda renovado o de baja. No firma digitalmente ni cobra las cuotas.' },
        { nombre: 'Seguimiento de clientes', hace: 'Quién no te ha contestado a un presupuesto y quién hace tiempo que no viene.', acaba: 'Acaba cuando apuntas qué te ha contestado o lo cierras. Los mensajes los envías tú.' },
      ] },
      { nombre: 'El trabajo', procesos: [
        { nombre: 'Trabajos y partes', hace: 'Entra el aviso, se lo asignas a alguien y se cierra en el móvil con las horas, el material, fotos y firma. Para lo que se hace en un día o en varios sueltos.', acaba: 'Acaba con el parte cerrado, aunque hagan falta varias visitas. No sigue a nadie por GPS.' },
        { nombre: 'Obras y proyectos', hace: 'Horas, materiales y extras firmados de un encargo largo, con varias personas y pagos por fases.', acaba: 'Acaba con la obra terminada. No hace certificaciones oficiales ni planos.' },
        { nombre: 'Fichajes', hace: 'Entradas, salidas y las horas del mes ya sumadas.', acaba: 'Acaba con las horas del mes listas para descargar. No hace nóminas ni turnos, ni usa lectores de huella.' },
        { nombre: 'Stock y pedidos', hace: 'Lo que te queda, un aviso antes de que se acabe y el pedido preparado.', acaba: 'Acaba cuando sumas lo que ha llegado. El pedido lo envías tú, y lleva un solo almacén.' },
      ] },
      { nombre: 'El dinero', procesos: [
        { nombre: 'Facturas y cobros', hace: 'Del presupuesto a la factura, y quién te debe.', acaba: 'Acaba con la factura marcada como cobrada. No cobra con tarjeta, no se conecta al banco ni presenta impuestos.' },
        { nombre: 'Gastos', hace: 'Las facturas de tus proveedores y cuándo vencen.', acaba: 'Acaba con la factura pagada. No es contabilidad, y las facturas las apuntas tú.' },
        { nombre: 'Lo que te deja cada trabajo', hace: 'Lo que has cobrado frente a lo que te ha costado.', acaba: 'Acaba cuando ves qué trabajos no compensan. Necesita «Facturas y cobros» y otro que diga lo que te cuesta: trabajos, obras, stock o gastos.' },
      ] },
    ],
    cuanto: 'Lo que cuesta, según cuántos elijas', unidad: 'procesos', iva: 'Todos los precios, + IVA. No pagas por usuario.',
    siempre: 'Siempre incluye la ficha de cada cliente, la agenda, las tareas y un panel con tus cifras.',
    decidir: 'No hace falta que lo traigas decidido.',
    dondeAcaba: 'Hasta dónde llega cada proceso',
    una: '¿Solo necesitas una cosa?', unaTexto: 'Quizá te baste una automatización: la sencilla cuesta 690 € + IVA.', unaEnlace: 'Mira qué puede hacer',
  },
  ca: {
    corto: 'Els processos',
    titulo: 'Tria què et vols treure de sobre',
    intro: 'El que avui portes entre Excel, paper i WhatsApp, en un sol lloc. Fins a nou processos, combinats com vulguis, a partir de tres.',
    grupos: [
      { nombre: 'Els teus clients', procesos: [
        { nombre: 'Contractes i venciments', hace: 'T’avisa abans de la data: un contracte que caduca, una quota que es renova o una revisió que toca.', acaba: 'Acaba quan queda renovat o de baixa. No signa digitalment ni cobra les quotes.' },
        { nombre: 'Seguiment de clients', hace: 'Qui no t’ha contestat un pressupost i qui fa temps que no ve.', acaba: 'Acaba quan apuntes què t’ha contestat o ho tanques. Els missatges els envies tu.' },
      ] },
      { nombre: 'La feina', procesos: [
        { nombre: 'Feines i parts', hace: 'Entra l’avís, l’assignes a algú i es tanca al mòbil amb les hores, el material, fotos i signatura. Per al que es fa en un dia o en uns quants de solts.', acaba: 'Acaba amb el part tancat, encara que calguin diverses visites. No segueix ningú per GPS.' },
        { nombre: 'Obres i projectes', hace: 'Hores, materials i extres signats d’un encàrrec llarg, amb diverses persones i pagaments per fases.', acaba: 'Acaba amb l’obra acabada. No fa certificacions oficials ni plànols.' },
        { nombre: 'Fitxatges', hace: 'Entrades, sortides i les hores del mes ja sumades.', acaba: 'Acaba amb les hores del mes a punt per descarregar. No fa nòmines ni torns, ni fa servir lectors d’empremta.' },
        { nombre: 'Estoc i comandes', hace: 'El que et queda, un avís abans que s’acabi i la comanda preparada.', acaba: 'Acaba quan sumes el que ha arribat. La comanda l’envies tu, i porta un sol magatzem.' },
      ] },
      { nombre: 'Els diners', procesos: [
        { nombre: 'Factures i cobraments', hace: 'Del pressupost a la factura, i qui et deu.', acaba: 'Acaba amb la factura marcada com a cobrada. No cobra amb targeta, no es connecta al banc ni presenta impostos.' },
        { nombre: 'Despeses', hace: 'Les factures dels teus proveïdors i quan vencen.', acaba: 'Acaba amb la factura pagada. No és comptabilitat, i les factures les apuntes tu.' },
        { nombre: 'El que et deixa cada feina', hace: 'El que has cobrat davant del que t’ha costat.', acaba: 'Acaba quan veus quines feines no compensen. Necessita «Factures i cobraments» i un altre que digui el que et costa: feines, obres, estoc o despeses.' },
      ] },
    ],
    cuanto: 'El que costa, segons quants en triïs', unidad: 'processos', iva: 'Tots els preus, + IVA. No pagues per usuari.',
    siempre: 'Sempre inclou la fitxa de cada client, l’agenda, les tasques i un panell amb les teves xifres.',
    decidir: 'No cal que ho portis decidit.',
    dondeAcaba: 'Fins on arriba cada procés',
    una: 'Només necessites una cosa?', unaTexto: 'Potser en tens prou amb una automatització: la senzilla costa 690 € + IVA.', unaEnlace: 'Mira què pot fer',
  },
  en: {
    corto: 'The processes',
    titulo: 'Choose what you want off your plate',
    intro: 'What you now keep between spreadsheets, paper and WhatsApp, in one place. Up to nine processes, combined however you like, from three upwards.',
    grupos: [
      { nombre: 'Your customers', procesos: [
        { nombre: 'Contracts and renewals', hace: 'It tells you before the date: a contract about to expire, a fee up for renewal or a service check that’s due.', acaba: 'It ends when it is renewed or cancelled. It doesn’t handle digital signatures or collect the fees.' },
        { nombre: 'Customer follow-up', hace: 'Who hasn’t replied to a quote and who hasn’t been in for a while.', acaba: 'It ends when you note down their answer or close it. You send the messages yourself.' },
      ] },
      { nombre: 'The work', procesos: [
        { nombre: 'Jobs and job sheets', hace: 'The call comes in, you assign it to someone and it’s closed on the phone with the hours, materials, photos and a signature. For work done in a day or over a few separate visits.', acaba: 'It ends with the job sheet closed, even if it takes several visits. It doesn’t track anyone by GPS.' },
        { nombre: 'Building work and projects', hace: 'Hours, materials and signed-off extras on a long job, with several people and staged payments.', acaba: 'It ends with the project finished. It doesn’t produce official certificates or plans.' },
        { nombre: 'Clocking in', hace: 'Start and finish times, with the month’s hours already added up.', acaba: 'It ends with the month’s hours ready to download. It doesn’t do payroll or shifts, or use fingerprint readers.' },
        { nombre: 'Stock and orders', hace: 'What you have left, a warning before it runs out and the order ready to go.', acaba: 'It ends when you add what has arrived. You send the order yourself, and it covers a single warehouse.' },
      ] },
      { nombre: 'The money', procesos: [
        { nombre: 'Invoices and payments', hace: 'From the quote to the invoice, and who owes you.', acaba: 'It ends with the invoice marked as paid. It doesn’t take card payments, connect to your bank or file taxes.' },
        { nombre: 'Expenses', hace: 'Your suppliers’ invoices and when they’re due.', acaba: 'It ends with the invoice paid. It isn’t accounting software, and you enter the invoices yourself.' },
        { nombre: 'What each job leaves you', hace: 'What you charged against what it cost you.', acaba: 'It ends when you see which jobs aren’t worth it. It needs “Invoices and payments” and another one that says what things cost you: jobs, projects, stock or expenses.' },
      ] },
    ],
    cuanto: 'What it costs, depending on how many you choose', unidad: 'processes', iva: 'All prices + VAT. You don’t pay per user.',
    siempre: 'It always includes each customer’s record, the calendar, tasks and a dashboard with your figures.',
    decidir: 'You don’t need to have it decided.',
    dondeAcaba: 'How far each process goes',
    una: 'Only need one thing?', unaTexto: 'An automation may be enough: a simple one costs 690€ + VAT.', unaEnlace: 'See what it can do',
  },
};
