// La automatización sencilla de 690 € es un formulario en la web del cliente que le llega a su correo y a una hoja; lo que
// le escriben por WhatsApp sigue en su WhatsApp (REGLA INSTALADORES del prompt). Aun así, TesS prometió que los avisos de
// WhatsApp «vayan directos a tu correo y a una hoja» (baterías del 20 y del 23/11, ADR-122), así que el servidor lo mira en
// cada respuesta. Se mira frase a frase y trozo a trozo (entre comas): la frase permitida, «un formulario que te llega a tu
// correo y a una hoja, y los que te escriban por WhatsApp los sigues teniendo ahí», junta las dos cosas en trozos distintos.
const plano = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const WHATSAPP = /\b(whatsapp|whatsapps|wasap|wasaps|wassap)\b/;
// Que lo que se mueve sean los mensajes o avisos (no un recordatorio de citas, que sí sale por correo).
const MENSAJES = /\b(aviso|avisos|mensaje|mensajes|avis|missatge|missatges|message|messages|notice|notices|request|requests)\b/;
// A dónde se promete que van.
const DESTINO = /\b(correo|correos|email|e-mail|mail|hoja|hojas|excel|correu|full|inbox|spreadsheet|sheet)\b/;

export function prometeWhatsAppAlCorreo(texto: string): boolean {
  return plano(texto)
    .split(/[.!?;:\n]+|,/)
    .some(trozo => WHATSAPP.test(trozo) && MENSAJES.test(trozo) && DESTINO.test(trozo));
}

// La web no manda a nadie a un programa de fuera; como mucho, a una automatizacion (Ruben, 31/12). Con la regla en el prompt,
// TesS seguia diciendo «un programa estandar de cuota mensual te puede servir», asi que tambien se mira aqui, frase a frase.
const DE_FUERA = /\b((opcion|opciones|opcio|opcions|solucion|soluciones|solucio|solucions) (de|con|amb) (cuota|quota)|wordpress|wix|holded|odoo|stel ?order|(programa|software|herramienta|programari|eina|aplicacion|app|tool|program)s? (\w+ ){0,2}(de factura\w*|estandar|estandard|generic\w*|de serie|de fuera|de fora|(de|con|amb) (cuota|quota)|mensual\w*|por suscripcion|per subscripcio)|(standard|generic|off-the-shelf|monthly|subscription) (\w+ ){0,2}(program|software|tool|app)s?)\b/;
const SE_LO_RECOMIENDA = /\b((resolver|resolverlo|resoldre|resoldre-ho) (con|amb)|(sino|nomes cal|solo necesitas|nomes necessites) un|(esta|va) muy bien|que (ja|ya) (hi ha|hay|existeix\w*|exist\w*)|(puede|podria|pot|podria) servir|basta (con|amb)|n’hi ha prou|(te|le|et) (puede|podria|pot|podria) (servir|bastar|valer|encajar|compensar|anar be|sortir)|(te|et) (sirve|serveix|basta|bastaria|bastara|vale|conviene|conve|compensa|encaja|encaixa|ira|anira|iria|aniria|saldra|sortira)|(es|sera|seria) (suficiente|suficient|mejor|millor|buena opcion|bona opcio)|(puede|podria|pot|podria) (servirte|bastarte|valerte|encajarte|servir-te)|(esta|estan|va|van) (bien|be)|te recomiendo|et recomano|en tens prou|(es|son) (una? )?(\w+ )?(muy |molt )?(buen[oa]?s?|bon[as]?|estupend\w*|genial\w*|fantastic\w*|excelent\w*|gran)|(hacen|fan|fa|hace) (el servei|el servicio|la feina|el apano)|(tienes|tens|hay|hi ha) (opciones|opcions)|(is|may be|might be|could be|would be) (enough|better|a good|fine)|will do|i recommend)\b/;

// De cuota o estandar y sin Ruben en la frase: se esta contando el de fuera, no el suyo.
const DE_CUOTA = /\b(programa|software|programari|aplicacion|app) (\w+ ){0,2}(estandar|estandard|de serie|(de|con|amb) (cuota|quota))\b/;

// Ni hablar mal de ellos: «un programa de cuota no te hace los presupuestos» es falso, y lo dijo (31/12).
const HABLA_MAL = /\b(no (te|et) (hace|hacen|fa|fan|da|dan|permite|deja|deixa|pasa|resuelve)|pelearte|barallar)/;

// Asegurar que se conecta con el programa del cliente: Ruben lo mira antes y lo dice por escrito (regla del prompt).
const SU_PROGRAMA = /\b(holded|odoo|stel ?order|billin|quipu|anfix|contasimple|factusol|contaplus|sage|(tu|teu|el teu|your) (programa|software|programari|program|current program)|programa de facturacio\w*)\b/;
const CONECTA = /\b((lo|la|el|se|es|te lo|puede|puedo|podemos|pot) (conecta\w*|connecta\w*|integra\w*|sincroniza\w*)|conectarse|conectarlo|connectar-se|connectar-lo|connects?|integrates?)\b/;
const LO_MIRA = /\b(si (se|es|le|li) (puede\w*|pueden|pot|poden)|mira\w*|comprueba|comprova|revisa|whether|checks?|looks?)\b/;

export function prometeConectar(texto: string): boolean {
  return plano(texto)
    .split(/[.!?;\n]+/)
    .some(frase => SU_PROGRAMA.test(frase) && CONECTA.test(frase) && !LO_MIRA.test(frase));
}

/** Lo que se contesta si, tras pedirle que lo corrija, sigue mandando fuera: se mira en la charla (Ruben, 31/12). */
export const EN_LA_CHARLA: Record<string, string> = {
  es: 'Eso lo mira Rubén contigo en una charla gratuita de 30 minutos: le cuentas qué quieres quitarte de encima y te dice qué haría él. Si es una sola cosa, quizá te baste una automatización sencilla, 690€ + IVA. ¿Qué es lo que más tiempo te quita?',
  ca: 'Això ho mira el Rubén amb tu en una xerrada gratuïta de 30 minuts: li expliques què et vols treure de sobre i et diu què faria ell. Si és una sola cosa, potser en tens prou amb una automatització senzilla, 690€ + IVA. Què és el que et pren més temps?',
  en: 'Rubén looks at that with you in a free 30-minute call: you tell him what you want off your plate and he tells you what he would do. If it is just one thing, a simple automation may be enough, 690€ + VAT. What takes up most of your time?',
};

// Ni comparar precios con una marca: «para lo que cuesta Holded, Ruben te monta algo a medida» es falso, y lo dijo (31/12).
const COMPARA_PRECIO = /\b(holded|odoo|stel ?order|wix)\b.*\b(cuest\w*|costa|costs?|cuota|quota|precio|preu|price|barat\w*|car[oa]|cheap\w*)\b|\b(cuest\w*|costa|costs?|cuota|quota|precio|preu|price|barat\w*|car[oa]|cheap\w*)\b.*\b(holded|odoo|stel ?order|wix)\b/;

export function comparaPrecio(texto: string): boolean {
  return plano(texto).split(/[.!?;\n]+/).some(frase => COMPARA_PRECIO.test(frase));
}

/** El precio del programa de gestion va por procesos y es cerrado: nada de «desde 5.900€». */
export function diceDesde(texto: string): boolean {
  return /\b(desde|des de|des dels|a partir de|from|starting at) (los |els |dels )?5[.,]?900/.test(plano(texto));
}

export function mandaFuera(texto: string): boolean {
  return plano(texto)
    .split(/[.!?;\n]+/)
    .some(frase => DE_FUERA.test(frase) && ((DE_CUOTA.test(frase) && !/ruben/.test(frase)) || HABLA_MAL.test(frase) || SE_LO_RECOMIENDA.test(frase.replace(/\b(no|not) (te|et|le|is|be) \w+/g, ''))));
}
