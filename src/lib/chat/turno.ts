// La orden de cada turno de TesS (ADR-122, addenda del 20/11, decisiones 1 y 4).
//
// Las normas de la llamada ya estaban en el prompt y el modelo gratuito no las cumplía: en la batería del 20/11 ofreció la
// llamada en 5 de 6 primeras respuestas, la repitió en respuestas seguidas y se la ofreció a quien abrió con «no voy a
// comprar». Así que el servidor mira la conversación y le añade a TesS una orden SOLO para ese turno. No depende de que el
// modelo cuente respuestas ni recuerde lo que dijo: eso lo hace este código.

export interface Mensaje {
  sender: 'bot' | 'user';
  text: string;
}

export type Turno = 'no_compra' | 'de_fuera' | 'su_programa' | 'caro' | 'ya_funciona' | 'primera' | 'tras_llamada' | 'libre';

const plano = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// «No voy a comprar», «solo quería saberlo», «no me interesa», «no tengo negocio», en castellano, catalán e inglés.
const NO_COMPRA = [
  /\bno (voy a|pienso|quiero) (comprar|contratar)/,
  /\bno (me )?interesa/,
  /\bsolo (queria|quiero|tengo) (saber|informacion|curiosidad|mirar)/,
  /\bsolo (miraba|estaba mirando|curiosidad|por curiosidad|era curiosidad)/,
  /\bno tengo (negocio|empresa)\b/,
  /\bestoy (contento|bien) (asi|como estoy)/,
  /\bno (vull|penso) (comprar|contractar)/,
  /\bnomes (volia|vull) (saber|informacio|mirar)/,
  /\bno m'interessa/,
  /\b(not (going to|gonna) buy|not interested|just (looking|curious|browsing)|i'?m not buying)/,
];

// «Caro», «no tengo presupuesto», «no me lo puedo permitir».
const CARO = [
  /\bcar[oa]s?\b/,
  /\bno (tengo|hay|me llega el) (presupuesto|dinero)/,
  /\b(se me va|se sale) de(l)? presupuesto/,
  /\bno me lo puedo permitir/,
  /\bmassa car/,
  /\bno (tinc|hi ha) (pressupost|diners)/,
  /\b(expensive|too much|can'?t afford|no budget|out of my budget)/,
];

// Lo que TesS dice cuando ofrece la llamada o la charla (antes «diagnóstico»: se sigue mirando por si aún lo dice).
const OFRECE_LLAMADA = [
  /\bte (llame|llama|llamara)\b/,
  /\bllamarte\b/,
  /\bdiagnostico\b/,
  /\bcharla\b/,
  /\benlace para (reservar|elegir)/,
  /\bet (truqui|truca|trucara)\b/,
  /\bdiagnostic\b/,
  /\bxerrada\b/,
  /\b(call you|give you a call|diagnosis|intro call)\b/,
];

// Un sí corto a lo que se le ofreció: entonces TesS tiene que seguir (pedir los datos o pasar el enlace), sin orden.
const SI = /^(si|vale|ok|okay|claro|perfecto|de acuerdo|venga|adelante|por favor|d'acord|endavant|yes|sure|please)\b/;

// Pregunta el precio él: en la primera respuesta se le puede dar, sin llamada.
const PREGUNTA_PRECIO = /\b(cuanto (cuesta|vale|cobras|cobra|sale|costaria)|precio|precios|quant (costa|val)|preu|how much|price)\b/;

// Si la versión de citas con WhatsApp ya funciona, o si se puede ver o probar (Rubén, 23/12: se monta con el primer negocio
// que la contrate). Sin esto, de primeras TesS no daba el enlace de reservas, porque la orden de la primera respuesta lo prohíbe.
const WHATSAPP = /\b(whats ?app|wasap|wassap|guasap)\b/;
const YA_FUNCIONA = [
  /\bya (esta|lo tienes?|la tienes?|lo teneis|funciona|existe|hay|lo usa|la usa)/,
  /\besta (ya )?(hech[oa]|terminad[oa]|en marcha|funcionando|list[oa])/,
  /\b(probarl[oa]|verl[oa]|(puedo|podria|puede|se puede) (ver|probar))\b/,
  /\b(ja (esta|funciona|existeix)|esta (fet|feta|en marxa)|(puc|podria|es pot) (veure|provar))\b/,
  /\b(already (work|exist|built|live|running)|up and running|is it (live|ready|built)|(can i|could i) (see|try|test))/,
];

// Una sola frase por turno, la del idioma en que pregunta. Con las tres delante, el modelo contestaba en catalán a quien
// preguntaba en castellano; y traduciendo él, «te devuelve» salía «et demana» (probado el 23/12).
const YA_FUNCIONA_FRASE = {
  es: "Todavía no está en marcha: te la monta Rubén cuando la contratas, y si en los tres primeros meses no te entra ninguna cita fuera de tu horario, te devuelve la puesta en marcha. Lo que sí puedes ver ya es la reserva desde un enlace, tal como la vería tu cliente: https://reservas.teselarsoftware.com/teselarsoftware?o=web",
  ca: "Encara no està en marxa: te la munta en Rubén quan la contractes, i si en els tres primers mesos no t'entra cap cita fora del teu horari, et torna la posada en marxa. El que sí que pots veure ja és la reserva des d'un enllaç, tal com la veuria el teu client: https://reservas.teselarsoftware.com/teselarsoftware?o=web",
  en: "It isn't up and running yet: Rubén sets it up for you when you sign up, and if you don't get a single booking outside your opening hours in the first three months, he refunds the setup fee. What you can already see is booking from a link, just as your customer would: https://reservas.teselarsoftware.com/teselarsoftware?o=web",
};
const NOMBRE = { es: 'castellano', ca: 'catalán', en: 'inglés' };
const EN_CATALAN = /\b(puc|podria provar|amb|tinc|aixo|aquest|veure|provar|abans|vull|es pot|teniu|algu|funciona ja|ja (funciona|esta|existeix))\b|[a-z]·l|\bl[’'](assistent|heu|has)/;
const EN_INGLES = /\b(the|does|is|it|can|could|have|my|your|already|with)\b/;

/** El idioma de una pregunta corta. Si no está claro, castellano. */
export function idiomaDe(texto: string): 'es' | 'ca' | 'en' {
  const t = plano(texto);
  return EN_CATALAN.test(t) ? 'ca' : EN_INGLES.test(t) ? 'en' : 'es';
}

// Un programa o una plataforma que no es de Rubén (31/12). Va por orden del turno porque chocaban dos normas: la de no mandar
// fuera pide ofrecer la charla, y la de la primera respuesta la prohíbe; sin salida, TesS contestaba «tens opcions de quota».
const MARCA = /\b(holded|odoo|stel ?order|wordpress|wix|billin|quipu|anfix|contasimple|factusol|contaplus|a3|sage|excel)\b/;
const PROGRAMA = /\b(programa|software|programari|aplicacion|aplicacio|app|program|tool)s?\b/;
const DE_CUOTA = /\b(cuota|quota|mensual|suscripcion|subscripcio|estandar|estandard|monthly|subscription|off-the-shelf)\b/;
const COMPARA = /\b(por que no|per que no|why not|why don'?t|mejor|millor|better|recomiendas?|recomanes?|recommend|barato|barat|economico|cheaper|basta\w*|suficiente|suficient|prou|enough|(me|em) (sirve|serveix|vale|val))\b/;
const SOLO_FACTURAS = /\b(solo|nomes|only|just) (\w+ ){0,3}(factur\w*|invoic\w*)/;
const CONECTA = /\b(conect\w*|connect\w*|integr\w*|sincroni\w*|seguir|continuar|mantener|mantenir|keep|(ya|ja) (uso|usamos|tengo|tenemos|utilizo|tinc|tenim|faig servir)|already (use|have))\b/;

/** Si pregunta por un programa ajeno: para compararlo («de_fuera») o porque ya trabaja con él («su_programa»). */
function programaAjeno(nuevo: string): 'de_fuera' | 'su_programa' | null {
  const t = plano(nuevo);
  const marca = MARCA.test(t);
  if (CONECTA.test(t) && (marca || /factura|facturacio|invoic/.test(t)) && !COMPARA.test(t)) return 'su_programa';
  if ((marca && COMPARA.test(t)) || (PROGRAMA.test(t) && DE_CUOTA.test(t)) || SOLO_FACTURAS.test(t)) return 'de_fuera';
  return null;
}

const coincide = (texto: string, patrones: RegExp[]) => patrones.some(p => p.test(plano(texto)));

/** Qué turno es. Prioridad: el «no» manda sobre todo; después un programa ajeno; después «caro»; después «¿ya funciona?»; después la primera respuesta; después la repetición. */
export function tipoDeTurno(historial: Mensaje[], nuevo: string): Turno {
  const delCliente = [...historial.filter(m => m.sender === 'user').map(m => m.text), nuevo];
  if (delCliente.some(t => coincide(t, NO_COMPRA))) return 'no_compra';
  const ajeno = programaAjeno(nuevo);
  if (ajeno) return ajeno;
  if (coincide(nuevo, CARO)) return 'caro';
  if (WHATSAPP.test(plano(nuevo)) && coincide(nuevo, YA_FUNCIONA)) return 'ya_funciona';

  // El widget manda su saludo como primer mensaje de TesS: la primera respuesta es la que no tiene ninguna de TesS después
  // del primer mensaje del cliente.
  const primerCliente = historial.findIndex(m => m.sender === 'user');
  const respuestas = primerCliente < 0 ? [] : historial.slice(primerCliente).filter(m => m.sender === 'bot');
  if (respuestas.length === 0) return 'primera';

  const anterior = respuestas[respuestas.length - 1].text;
  if (coincide(anterior, OFRECE_LLAMADA) && !SI.test(plano(nuevo.trim()))) return 'tras_llamada';
  return 'libre';
}

/** La orden que se añade al final del prompt en este turno, o null si no hace falta ninguna. */
export function ordenDelTurno(historial: Mensaje[], nuevo: string): string | null {
  switch (tipoDeTurno(historial, nuevo)) {
    case 'no_compra':
      return 'El cliente ha dicho que no va a comprar o que solo quiere información. Contesta lo que pregunte y NO ofrezcas nada: ni productos, ni precios que no pida, ni la llamada, ni la charla, ni el enlace. No le hagas preguntas sobre su negocio. Como mucho, dile que aquí estás si algún día lo necesita.';
    case 'de_fuera':
      return 'Pregunta por un programa o una plataforma que no es de Rubén, o solo quiere hacer facturas. NO digas si eso le sirve, le basta, le conviene, es bueno o es barato, ni qué hace o deja de hacer, ni que existen otras opciones, ni que Rubén se conecta con él. Di, en dos o tres frases, qué hace Rubén para lo que cuenta: para una web sencilla, la Web Esencial (990€ + IVA); para los presupuestos, una automatización sencilla que los saca en PDF desde un formulario (690€ + IVA); si quiere que la factura salga del trabajo hecho, el programa de gestión, con hasta nueve procesos combinados como quiera. NO digas que la automatización hace facturas. Después di que qué le compensa lo mira Rubén con él en la charla gratuita de 30 minutos (aquí sí puedes nombrarla, sin pedirle datos ni pasarle el enlace) y acaba con UNA pregunta sobre su negocio.';
    case 'su_programa':
      return 'Ya trabaja con un programa y pregunta si puede seguir con él o si se conecta. Contesta que no tiene por qué dejarlo, y que Rubén mira antes, con ese programa delante, si se le pueden pasar los datos, y se lo dice por escrito antes de que encargue nada. NO digas que sí se conecta ni que Rubén lo conecta, ni opines de ese programa. En esta respuesta NO ofrezcas la llamada ni el enlace. Acaba con UNA pregunta: qué programa usa, si no lo ha dicho, o qué le hace perder más tiempo.';
    case 'caro':
      return 'Le parece caro o no tiene presupuesto. NO repitas el precio que ya le diste. Baja un escalón (citas con WhatsApp → sin WhatsApp; la tienda → la Web Esencial con botón de WhatsApp), o dile que con lo que tiene le basta o que lo puede hacer él. Acaba con estas dos frases, tal cual y sin ninguna otra pregunta delante (nada de «¿quieres que Rubén te llame?»): «Si quieres, Rubén lo mira contigo en una charla gratuita de 30 minutos. ¿Te paso el enlace para elegir hora, o prefieres que te llame él?» No ofrezcas solo la llamada.';
    case 'ya_funciona':
      return `Pregunta si la versión de citas con WhatsApp ya funciona o si la puede ver. Contesta en ${NOMBRE[idiomaDe(nuevo)]}, con esta frase tal cual y entera: «${YA_FUNCIONA_FRASE[idiomaDe(nuevo)]}» El enlace, aquí, es para verlo, no para ofrecer la charla. Después, como mucho, UNA pregunta sobre su negocio. No ofrezcas la llamada ni la charla.`;
    case 'primera':
      if (PREGUNTA_PRECIO.test(plano(nuevo)) && /\b(gestion|gestio|management)\b/.test(plano(nuevo)))
        return 'Es tu primera respuesta y pregunta el precio del programa de gestión: dáselo (con tres procesos, 5.900€ + IVA; con los nueve, 15.930€ + IVA; hasta nueve, combinados como quiera), aunque su negocio trabaje con cita. No le digas que no le hace falta. Si trabaja con cita, puedes añadir en una frase el producto de citas. En esta respuesta NO ofrezcas la llamada, ni la charla, ni el enlace. Acaba con UNA pregunta sobre su negocio.';
      return PREGUNTA_PRECIO.test(plano(nuevo))
        ? 'Es tu primera respuesta y pregunta el precio: dáselo, con + IVA. En esta respuesta NO ofrezcas la llamada, ni la charla, ni el enlace. Acaba con UNA pregunta sobre su negocio o lo que pierde hoy.'
        : 'Es tu primera respuesta. Contesta lo que pregunte y acaba con UNA pregunta sobre su negocio o lo que pierde hoy. En esta respuesta NO ofrezcas la llamada, ni la charla, ni el enlace, y NO des precios: todavía no sabes qué le falta.';
    case 'tras_llamada':
      return 'En tu respuesta anterior ya ofreciste la llamada o la charla y no ha dicho que sí. En esta NO lo vuelvas a ofrecer: contesta lo que pregunte y acaba con una pregunta sobre lo que le falta o lo que pierde hoy.';
    default:
      return null;
  }
}
