// El glosario (ADR-126, W7; plan de paginas, fase 4): 15 terminos que llevan a un servicio, en es y ca (W4: sin ingles),
// con la plantilla de articulo del PRD: titulo «X: que es y para que sirve en tu negocio», entradilla de dos frases que ya
// contesta, apartados que son preguntas reales, un ejemplo de un negocio de aqui (siempre «imagina»: no es un cliente), sus
// servicios y dos terminos mas. Lista aprobada por Ruben el 18/12; textos en castellano, el 18/12 («bastante bien»; Verifactu
// rehecho con el: Word, Excel, la gestoria y la factura electronica). Borrador y razones en
// `docs/paginas-y-contenido/glosario-borrador-es.md`. Precios y condiciones, del catalogo (`dictionaries.ts`); lo legal, con
// fuente oficial y fecha de consulta (`fuentes`), comprobado el dia que se escribio.
import type { Locale } from '../i18n/dictionaries';

export type IdiomaGlosario = Extract<Locale, 'es' | 'ca'>;
export const IDIOMAS_GLOSARIO: IdiomaGlosario[] = ['es', 'ca'];

export type Grupo = 'atender' | 'organizar' | 'web' | 'obligaciones';

export interface TextosTermino {
  /** El termino tal cual, para el indice, las migas y los enlaces entre terminos. */
  nombre: string;
  titulo: string;
  entradilla: string;
  apartados: { q: string; a: string }[];
  ejemplo: string;
}

export interface Termino {
  id: string;
  grupo: Grupo;
  slug: Record<IdiomaGlosario, string>;
  /** Ids de `SERVICIOS` (uno como minimo): el termino que no tiene adonde ir no entra (PRD 7). */
  servicios: string[];
  /** Dos terminos mas (PRD, plantilla de articulo). */
  relacionados: [string, string];
  /** Lo legal y lo fiscal, con su fuente oficial y la fecha en que se consulto (08_Datos_y_Cumplimiento). */
  fuentes?: { texto: string; url: string; consultada: string }[];
  textos: Record<IdiomaGlosario, TextosTermino>;
}

export const FAMILIA_GLOSARIO: Record<IdiomaGlosario, string> = { es: 'glosario', ca: 'glossari' };
const CONSULTA = '2026-12-18';

export const GLOSARIO: Termino[] = [
  {
    id: 'reservas-online', grupo: 'atender', slug: { es: 'reservas-online', ca: 'reserves-en-linia' },
    servicios: ['citas', 'web-esencial'], relacionados: ['recordatorios', 'whatsapp-business'],
    textos: {
      es: {
        nombre: 'Reservas online',
        titulo: 'Reservas online: qué son y para qué sirven en tu negocio',
        entradilla: 'Una reserva online es una cita que tu cliente coge solo, desde el móvil, sin llamarte ni escribirte. Tú la encuentras ya apuntada en tu agenda.',
        apartados: [
          { q: '¿Qué cambia respecto a coger las citas por teléfono o WhatsApp?', a: 'Que la cita no espera a que tengas las manos libres. El cliente ve los huecos que de verdad tienes, elige uno y queda cerrado. Si a las once de la noche quiere hora para el sábado, la coge a las once de la noche.' },
          { q: '¿Desde dónde reserva el cliente?', a: 'Desde un enlace: el de tu web, tu ficha de Google, tu Instagram o el que le mandas por WhatsApp. Todos llevan a la misma página de citas.' },
          { q: '¿Y si un cliente prefiere seguir llamando?', a: 'Le das hora tú y la apuntas en la misma agenda: lo que entra por teléfono y lo que entra solo se ven en el mismo sitio.' },
        ],
        ejemplo: 'Imagina una barbería de Lloret con dos sillas. Hoy, entre corte y corte, el barbero contesta mensajes con la libreta delante. Con reservas online, cada silla tiene su agenda, el cliente elige con quién y a qué hora, y la cita sale en el Google Calendar del barbero.',
      },
      ca: {
        nombre: 'Reserves en línia',
        titulo: 'Reserves en línia: què són i per a què serveixen al teu negoci',
        entradilla: 'Una reserva en línia és una cita que el teu client agafa sol, des del mòbil, sense trucar-te ni escriure’t. Tu la trobes ja apuntada a la teva agenda.',
        apartados: [
          { q: 'Què canvia respecte a agafar les cites per telèfon o WhatsApp?', a: 'Que la cita no espera que tinguis les mans lliures. El client veu els forats que de debò tens, en tria un i queda tancat. Si a les onze de la nit vol hora per a dissabte, l’agafa a les onze de la nit.' },
          { q: 'Des d’on reserva el client?', a: 'Des d’un enllaç: el de la teva web, la teva fitxa de Google, el teu Instagram o el que li envies per WhatsApp. Tots porten a la mateixa pàgina de cites.' },
          { q: 'I si un client prefereix continuar trucant?', a: 'Li dones hora tu i l’apuntes a la mateixa agenda: el que entra per telèfon i el que entra sol es veuen al mateix lloc.' },
        ],
        ejemplo: 'Imagina una barberia de Lloret amb dues cadires. Avui, entre tall i tall, el barber contesta missatges amb la llibreta al davant. Amb reserves en línia, cada cadira té la seva agenda, el client tria amb qui i a quina hora, i la cita surt al Google Calendar del barber.',
      },
    },
  },
  {
    id: 'recordatorios', grupo: 'atender', slug: { es: 'recordatorios-de-cita', ca: 'recordatoris-de-cita' },
    servicios: ['citas'], relacionados: ['reservas-online', 'whatsapp-business'],
    textos: {
      es: {
        nombre: 'Recordatorios de cita',
        titulo: 'Recordatorios de cita: qué son y para qué sirven en tu negocio',
        entradilla: 'Un recordatorio de cita es un mensaje que le llega solo a tu cliente el día antes, para que no se le olvide. Si no puede venir, la anula y la hora vuelve a quedar libre para otro.',
        apartados: [
          { q: '¿Por correo o por WhatsApp?', a: 'Las dos cosas existen. En la versión sin WhatsApp del programa de citas, la confirmación y el recordatorio llegan por correo. En la versión con WhatsApp, los manda el asistente por WhatsApp.' },
          { q: '¿Para qué sirve si mis clientes ya son de confianza?', a: 'Para la hora que se queda vacía porque alguien se despistó. Si anula desde el recordatorio, esa hora la puede coger otro en lugar de perderse.' },
        ],
        ejemplo: 'Imagina un fisioterapeuta de Blanes que trabaja solo. Hoy, si el de las cinco no aparece, la hora se pierde. Con el recordatorio, el paciente que no puede venir la anula la víspera, y la hora vuelve a salir libre en su página.',
      },
      ca: {
        nombre: 'Recordatoris de cita',
        titulo: 'Recordatoris de cita: què són i per a què serveixen al teu negoci',
        entradilla: 'Un recordatori de cita és un missatge que arriba sol al teu client el dia abans, perquè no se n’oblidi. Si no pot venir, l’anul·la i l’hora torna a quedar lliure per a un altre.',
        apartados: [
          { q: 'Per correu o per WhatsApp?', a: 'Existeixen totes dues coses. A la versió sense WhatsApp del programa de cites, la confirmació i el recordatori arriben per correu. A la versió amb WhatsApp, els envia l’assistent per WhatsApp.' },
          { q: 'Per a què serveix si els meus clients ja són de confiança?', a: 'Per a l’hora que es queda buida perquè algú s’ha despistat. Si l’anul·la des del recordatori, aquella hora la pot agafar un altre en lloc de perdre’s.' },
        ],
        ejemplo: 'Imagina un fisioterapeuta de Blanes que treballa sol. Avui, si el de les cinc no apareix, l’hora es perd. Amb el recordatori, el pacient que no pot venir l’anul·la la vigília, i l’hora torna a sortir lliure a la seva pàgina.',
      },
    },
  },
  {
    id: 'whatsapp-business', grupo: 'atender', slug: { es: 'whatsapp-business', ca: 'whatsapp-business' },
    servicios: ['citas', 'ia'], relacionados: ['recordatorios', 'asistente-ia'],
    textos: {
      es: {
        nombre: 'WhatsApp Business',
        titulo: 'WhatsApp Business: qué es y para qué sirve en tu negocio',
        entradilla: 'WhatsApp Business es la aplicación de WhatsApp para negocios: gratis, con tu mismo número, y con herramientas como el catálogo o las respuestas rápidas. Es también lo que hace falta para que un sistema conteste tu WhatsApp por ti.',
        apartados: [
          { q: '¿Qué diferencia hay con el WhatsApp normal?', a: 'Para ti, casi ninguna: sigues escribiendo desde el móvil. El cambio es gratis, tarda unos diez minutos y conservas el número, los chats y los contactos.' },
          { q: '¿Puede un programa coger citas por mi WhatsApp?', a: 'Sí, si tu número está en WhatsApp Business y se enlaza con el sistema. Ese enlace depende de una aprobación de Meta, que no controlo: por eso el plazo se da por escrito en la propuesta.' },
        ],
        ejemplo: 'Imagina un centro de estética de Tossa al que en agosto le escriben en tres idiomas. Con su número en WhatsApp Business conectado, un asistente contesta a cualquier hora, mira los huecos libres y deja la cita reservada. Ella sigue escribiendo desde su móvil cuando quiere.',
      },
      ca: {
        nombre: 'WhatsApp Business',
        titulo: 'WhatsApp Business: què és i per a què serveix al teu negoci',
        entradilla: 'WhatsApp Business és l’aplicació de WhatsApp per a negocis: gratuïta, amb el teu mateix número, i amb eines com el catàleg o les respostes ràpides. També és el que cal perquè un sistema contesti el teu WhatsApp per tu.',
        apartados: [
          { q: 'Quina diferència hi ha amb el WhatsApp normal?', a: 'Per a tu, gairebé cap: continues escrivint des del mòbil. El canvi és gratuït, triga uns deu minuts i conserves el número, els xats i els contactes.' },
          { q: 'Pot un programa agafar cites pel meu WhatsApp?', a: 'Sí, si el teu número és a WhatsApp Business i s’enllaça amb el sistema. Aquest enllaç depèn d’una aprovació de Meta, que no controlo: per això el termini es dona per escrit a la proposta.' },
        ],
        ejemplo: 'Imagina un centre d’estètica de Tossa a qui a l’agost escriuen en tres idiomes. Amb el seu número a WhatsApp Business connectat, un assistent contesta a qualsevol hora, mira els forats lliures i deixa la cita reservada. Ella continua escrivint des del seu mòbil quan vol.',
      },
    },
  },
  {
    id: 'chatbot', grupo: 'atender', slug: { es: 'chatbot', ca: 'xatbot' },
    servicios: ['automatizaciones', 'ia'], relacionados: ['asistente-ia', 'automatizacion'],
    textos: {
      es: {
        nombre: 'Chatbot',
        titulo: 'Chatbot: qué es y para qué sirve en tu negocio',
        entradilla: 'Un chatbot es una ventanita de chat en tu web que contesta sola. Puede ir con respuestas fijas que escribes tú, o con inteligencia artificial que entiende lo que le preguntan.',
        apartados: [
          { q: '¿Qué es un chatbot guiado?', a: 'El que no lleva IA: botones y menús con las respuestas que tú has escrito. Si le preguntan algo que no está en el guion, ofrece tu contacto. Para tu web o Telegram, 690€ y sin cuota.' },
          { q: '¿Cuándo me sirve uno con IA?', a: 'Cuando te preguntan muchas cosas distintas con sus propias palabras y un menú no las cubre. Eso es un asistente de IA.' },
        ],
        ejemplo: 'Imagina una gestoría de Lloret a la que cada trimestre le preguntan lo mismo: qué papeles traer y hasta cuándo. Un chatbot guiado lo contesta con tres botones, y el que tiene otra duda deja su contacto.',
      },
      ca: {
        nombre: 'Xatbot',
        titulo: 'Xatbot: què és i per a què serveix al teu negoci',
        entradilla: 'Un xatbot és una finestreta de xat a la teva web que contesta sola. Pot anar amb respostes fixes que escrius tu, o amb intel·ligència artificial que entén el que li pregunten.',
        apartados: [
          { q: 'Què és un xatbot guiat?', a: 'El que no porta IA: botons i menús amb les respostes que has escrit tu. Si li pregunten alguna cosa que no és al guió, ofereix el teu contacte. Per a la teva web o Telegram, 690€ i sense quota.' },
          { q: 'Quan em serveix un amb IA?', a: 'Quan et pregunten moltes coses diferents amb les seves pròpies paraules i un menú no les cobreix. Això és un assistent d’IA.' },
        ],
        ejemplo: 'Imagina una gestoria de Lloret a qui cada trimestre pregunten el mateix: quins papers han de portar i fins quan. Un xatbot guiat ho contesta amb tres botons, i qui té un altre dubte deixa el seu contacte.',
      },
    },
  },
  {
    id: 'asistente-ia', grupo: 'atender', slug: { es: 'asistente-de-ia', ca: 'assistent-d-ia' },
    servicios: ['ia'], relacionados: ['chatbot', 'agente-ia'],
    textos: {
      es: {
        nombre: 'Asistente de IA',
        titulo: 'Asistente de IA: qué es y para qué sirve en tu negocio',
        entradilla: 'Un asistente de IA es un chat que entiende lo que le escriben con palabras normales y contesta con la información de tu negocio. Lo que no sabe, no se lo inventa: recoge el contacto y te lo pasa.',
        apartados: [
          { q: '¿En qué se diferencia de un chatbot?', a: 'El chatbot sigue un guion; el asistente entiende la pregunta aunque nadie la haya previsto. El chat de la esquina de esta web es un asistente.' },
          { q: '¿Cuánto cuesta y quién lo vigila?', a: '990€ de puesta en marcha y 49€ al mes, con la IA incluida y sin darte de alta en nada. Cada mes reviso sus conversaciones y corrijo lo que haya contestado mal.' },
        ],
        ejemplo: 'Imagina una inmobiliaria de Blanes que recibe consultas en inglés y en francés a medianoche. El asistente contesta con lo que hay en su web, y el que quiere ver un piso deja su teléfono para que le llamen por la mañana.',
      },
      ca: {
        nombre: 'Assistent d’IA',
        titulo: 'Assistent d’IA: què és i per a què serveix al teu negoci',
        entradilla: 'Un assistent d’IA és un xat que entén el que li escriuen amb paraules normals i contesta amb la informació del teu negoci. El que no sap, no s’ho inventa: recull el contacte i te’l passa.',
        apartados: [
          { q: 'En què es diferencia d’un xatbot?', a: 'El xatbot segueix un guió; l’assistent entén la pregunta encara que ningú no l’hagi prevista. El xat del racó d’aquesta web és un assistent.' },
          { q: 'Quant costa i qui el vigila?', a: '990€ de posada en marxa i 49€ al mes, amb la IA inclosa i sense donar-te d’alta enlloc. Cada mes reviso les seves converses i corregeixo el que hagi contestat malament.' },
        ],
        ejemplo: 'Imagina una immobiliària de Blanes que rep consultes en anglès i en francès a mitjanit. L’assistent contesta amb el que hi ha a la seva web, i qui vol veure un pis deixa el telèfon perquè li truquin al matí.',
      },
    },
  },
  {
    id: 'agente-ia', grupo: 'atender', slug: { es: 'agente-de-ia', ca: 'agent-d-ia' },
    servicios: ['ia', 'automatizaciones'], relacionados: ['asistente-ia', 'automatizacion'],
    textos: {
      es: {
        nombre: 'Agente de IA',
        titulo: 'Agente de IA: qué es y para qué sirve en tu negocio',
        entradilla: 'Un agente de IA es una IA que, además de contestar, hace cosas: reserva una cita, rellena un documento o deja un trabajo preparado. Lo importante es decidir qué hace solo y qué revisa una persona.',
        apartados: [
          { q: '¿Qué diferencia hay con un asistente?', a: 'El asistente informa; el agente actúa. El programa de citas con WhatsApp, por ejemplo, mira tu agenda, reserva y confirma: no solo contesta.' },
          { q: '¿Me puedo fiar de lo que haga?', a: 'Lo que tiene que salir bien siempre se fija con reglas. Y lo que tiene riesgo, como un correo a un cliente o un informe, lo prepara la IA y lo revisa una persona antes de que salga.' },
        ],
        ejemplo: 'Imagina un taller de Lloret que recibe por correo los pedidos de piezas. Un agente lee cada correo, apunta lo que pide y deja preparada la respuesta; el mecánico la mira y la manda.',
      },
      ca: {
        nombre: 'Agent d’IA',
        titulo: 'Agent d’IA: què és i per a què serveix al teu negoci',
        entradilla: 'Un agent d’IA és una IA que, a més de contestar, fa coses: reserva una cita, omple un document o deixa una feina preparada. L’important és decidir què fa sol i què revisa una persona.',
        apartados: [
          { q: 'Quina diferència hi ha amb un assistent?', a: 'L’assistent informa; l’agent actua. El programa de cites amb WhatsApp, per exemple, mira la teva agenda, reserva i confirma: no només contesta.' },
          { q: 'Me’n puc refiar?', a: 'El que ha de sortir bé sempre es resol amb regles. I el que té risc, com un correu a un client o un informe, el prepara la IA i el revisa una persona abans que surti.' },
        ],
        ejemplo: 'Imagina un taller de Lloret que rep per correu les comandes de peces. Un agent llegeix cada correu, apunta el que demana i deixa preparada la resposta; el mecànic la mira i l’envia.',
      },
    },
  },
  {
    id: 'erp', grupo: 'organizar', slug: { es: 'programa-de-gestion-erp', ca: 'programa-de-gestio-erp' },
    servicios: ['gestion', 'auditoria'], relacionados: ['crm', 'verifactu'],
    textos: {
      es: {
        nombre: 'Programa de gestión (ERP)',
        titulo: 'Programa de gestión (ERP): qué es y para qué sirve en tu negocio',
        entradilla: 'Un programa de gestión, o ERP, es el sitio donde llevas tu negocio: clientes, trabajos, facturas o stock, en vez de repartidos entre Excel, papel y WhatsApp. Uno a medida hace lo que tú haces, en el orden en que lo haces.',
        apartados: [
          { q: '¿A medida o de serie?', a: 'Uno de serie te obliga a trabajar como lo pensó otro, y muchos cobran por cada usuario. Uno a medida se hace sobre tu forma de trabajar y no pagas por usuario.' },
          { q: '¿Cuánto cuesta?', a: 'Tres piezas que se combinan: clientes y contratos, técnicos y trabajos, y facturas y stock. 5.900€ cada una; dos juntas, 10.915€; las tres, 15.930€. Se empieza por la auditoría.' },
        ],
        ejemplo: 'Imagina una empresa de instalaciones de Blanes con cinco técnicos. Hoy los avisos llegan por WhatsApp, el parte se rellena en papel y la factura sale días después. Con un programa de gestión, el aviso entra, el técnico lo ve en el móvil, cierra el parte allí mismo y la factura sale de ese parte.',
      },
      ca: {
        nombre: 'Programa de gestió (ERP)',
        titulo: 'Programa de gestió (ERP): què és i per a què serveix al teu negoci',
        entradilla: 'Un programa de gestió, o ERP, és el lloc on portes el teu negoci: clients, feines, factures o estoc, en lloc de repartits entre Excel, paper i WhatsApp. Un a mida fa el que fas tu, en l’ordre en què ho fas.',
        apartados: [
          { q: 'A mida o de sèrie?', a: 'Un de sèrie t’obliga a treballar com ho va pensar un altre, i molts cobren per cada usuari. Un a mida es fa sobre la teva manera de treballar i no pagues per usuari.' },
          { q: 'Quant costa?', a: 'Tres peces que es combinen: clients i contractes, tècnics i feines, i factures i estoc. 5.900€ cadascuna; dues juntes, 10.915€; les tres, 15.930€. Es comença per l’auditoria.' },
        ],
        ejemplo: 'Imagina una empresa d’instal·lacions de Blanes amb cinc tècnics. Avui els avisos arriben per WhatsApp, el full de treball s’omple en paper i la factura surt dies després. Amb un programa de gestió, l’avís entra, el tècnic el veu al mòbil, tanca el full allà mateix i la factura surt d’aquest full.',
      },
    },
  },
  {
    id: 'crm', grupo: 'organizar', slug: { es: 'crm', ca: 'crm' },
    servicios: ['gestion'], relacionados: ['erp', 'api'],
    textos: {
      es: {
        nombre: 'CRM',
        titulo: 'CRM: qué es y para qué sirve en tu negocio',
        entradilla: 'Un CRM es la lista de tus clientes con todo lo suyo: qué tienen contratado, qué te han pedido y cuándo hablaste con ellos por última vez. Sirve para que nadie se quede sin respuesta porque «estaba en el móvil de otro».',
        apartados: [
          { q: '¿Necesito un CRM si ya tengo un Excel?', a: 'Si una sola persona lo lleva y no se le escapa nada, quizá no. Cuando son varios, el Excel se duplica, se queda viejo y nadie sabe cuál es el bueno.' },
          { q: '¿Es lo mismo que un programa de gestión?', a: 'Es una parte. En el programa de gestión a medida, la pieza de clientes y contratos hace de CRM, y se puede juntar con las de técnicos y facturas.' },
        ],
        ejemplo: 'Imagina una inmobiliaria de Lloret: cada comercial apunta a sus compradores en su libreta. Con un CRM, quien coge el teléfono ve qué buscaba ese comprador y qué pisos se le enseñaron.',
      },
      ca: {
        nombre: 'CRM',
        titulo: 'CRM: què és i per a què serveix al teu negoci',
        entradilla: 'Un CRM és la llista dels teus clients amb tot el seu: què tenen contractat, què t’han demanat i quan hi vas parlar per última vegada. Serveix perquè ningú no es quedi sense resposta perquè «era al mòbil d’un altre».',
        apartados: [
          { q: 'Necessito un CRM si ja tinc un Excel?', a: 'Si el porta una sola persona i no se li escapa res, potser no. Quan són diversos, l’Excel es duplica, es queda vell i ningú no sap quin és el bo.' },
          { q: 'És el mateix que un programa de gestió?', a: 'És una part. Al programa de gestió a mida, la peça de clients i contractes fa de CRM, i es pot ajuntar amb les de tècnics i factures.' },
        ],
        ejemplo: 'Imagina una immobiliària de Lloret: cada comercial apunta els seus compradors a la seva llibreta. Amb un CRM, qui agafa el telèfon veu què buscava aquell comprador i quins pisos se li van ensenyar.',
      },
    },
  },
  {
    id: 'automatizacion', grupo: 'organizar', slug: { es: 'automatizacion', ca: 'automatitzacio' },
    servicios: ['automatizaciones'], relacionados: ['api', 'auditoria'],
    textos: {
      es: {
        nombre: 'Automatización',
        titulo: 'Automatización: qué es y para qué sirve en tu negocio',
        entradilla: 'Una automatización es una tarea que hoy alguien hace a mano cada semana y que pasa a hacerse sola. Por ejemplo, que un formulario se convierta en un presupuesto en PDF sin que lo escriba nadie.',
        apartados: [
          { q: '¿Qué se puede automatizar?', a: 'Lo que se repite igual cada vez: presupuestos desde un formulario, facturas que se mandan solas por correo, datos de los correos que pasan a una hoja de cálculo, avisos e informes.' },
          { q: '¿Cuánto cuesta?', a: 'Cada automatización sencilla, 690€. Si hay que leer documentos, conectar un programa que no se conecta o pasar datos en los dos sentidos, va a medida, tras la auditoría.' },
        ],
        ejemplo: 'Imagina una empresa de reformas de Tossa que copia a mano en un Excel cada petición de presupuesto que le llega. Con una automatización, cada petición entra sola en la hoja y el presupuesto sale en PDF.',
      },
      ca: {
        nombre: 'Automatització',
        titulo: 'Automatització: què és i per a què serveix al teu negoci',
        entradilla: 'Una automatització és una tasca que avui algú fa a mà cada setmana i que passa a fer-se sola. Per exemple, que un formulari es converteixi en un pressupost en PDF sense que l’escrigui ningú.',
        apartados: [
          { q: 'Què es pot automatitzar?', a: 'El que es repeteix igual cada vegada: pressupostos des d’un formulari, factures que s’envien soles per correu, dades dels correus que passen a un full de càlcul, avisos i informes.' },
          { q: 'Quant costa?', a: 'Cada automatització senzilla, 690€. Si cal llegir documents, connectar un programa que no es connecta o passar dades en tots dos sentits, va a mida, després de l’auditoria.' },
        ],
        ejemplo: 'Imagina una empresa de reformes de Tossa que copia a mà en un Excel cada petició de pressupost que li arriba. Amb una automatització, cada petició entra sola al full i el pressupost surt en PDF.',
      },
    },
  },
  {
    id: 'api', grupo: 'organizar', slug: { es: 'api-e-integracion', ca: 'api-i-integracio' },
    servicios: ['automatizaciones', 'gestion'], relacionados: ['automatizacion', 'crm'],
    textos: {
      es: {
        nombre: 'API e integración',
        titulo: 'API e integración: qué es y para qué sirve en tu negocio',
        entradilla: 'Una API es la puerta por la que un programa deja que otro le pida o le pase datos. Integrar es usar esas puertas para que tus programas se hablen entre sí y no tengas que copiar lo mismo dos veces.',
        apartados: [
          { q: '¿Cómo sé si mi programa tiene API?', a: 'Lo pone en su documentación o te lo dice su soporte. Si no la tiene, a veces hay otras vías, y eso se mira en la auditoría antes de prometer nada.' },
          { q: '¿Para qué me sirve?', a: 'Para que lo que entra por un lado (una reserva, un pedido, un formulario) aparezca solo en el otro (tu agenda, tu programa de facturas, tu hoja).' },
        ],
        ejemplo: 'Imagina una gestoría de Blanes que recibe los datos de sus clientes por correo y los teclea en su programa de contabilidad. Con una integración, los datos pasan del correo al programa sin teclearlos.',
      },
      ca: {
        nombre: 'API i integració',
        titulo: 'API i integració: què és i per a què serveix al teu negoci',
        entradilla: 'Una API és la porta per la qual un programa deixa que un altre li demani o li passi dades. Integrar és fer servir aquestes portes perquè els teus programes es parlin entre ells i no hagis de copiar el mateix dues vegades.',
        apartados: [
          { q: 'Com sé si el meu programa té API?', a: 'Ho posa a la seva documentació o t’ho diu el seu suport. Si no en té, de vegades hi ha altres vies, i això es mira a l’auditoria abans de prometre res.' },
          { q: 'Per a què em serveix?', a: 'Perquè el que entra per un costat (una reserva, una comanda, un formulari) aparegui sol a l’altre (la teva agenda, el teu programa de factures, el teu full).' },
        ],
        ejemplo: 'Imagina una gestoria de Blanes que rep les dades dels seus clients per correu i les tecleja al seu programa de comptabilitat. Amb una integració, les dades passen del correu al programa sense teclejar-les.',
      },
    },
  },
  {
    id: 'auditoria', grupo: 'organizar', slug: { es: 'auditoria-de-procesos', ca: 'auditoria-de-processos' },
    servicios: ['auditoria'], relacionados: ['erp', 'automatizacion'],
    textos: {
      es: {
        nombre: 'Auditoría de procesos',
        titulo: 'Auditoría de procesos: qué es y cuándo vale la pena',
        entradilla: 'Una auditoría de procesos es mirar contigo, con tus datos delante, dónde se te van las horas o el dinero, antes de gastarte nada. Te llevas por escrito qué cambiaría y por dónde empezar.',
        apartados: [
          { q: '¿Cuándo vale la pena?', a: 'Cuando lo que necesitas va a medida: un programa de gestión, una automatización compleja o IA. Si lo que necesitas es algo cerrado, como las citas o una web, pasas directamente a la propuesta.' },
          { q: '¿Qué incluye y cuánto cuesta?', a: 'Una sesión de 60 a 90 minutos y el mapa de hasta tres procesos. 150€, que se descuentan del proyecto si aceptas la propuesta en los 30 días siguientes.' },
        ],
        ejemplo: 'Imagina un taller de Lloret que llega al viernes con la sensación de que la semana se le ha ido en papeles. La auditoría le dice cuántas horas son, en qué, y qué arreglar primero.',
      },
      ca: {
        nombre: 'Auditoria de processos',
        titulo: 'Auditoria de processos: què és i quan val la pena',
        entradilla: 'Una auditoria de processos és mirar amb tu, amb les teves dades al davant, on se te’n van les hores o els diners, abans de gastar res. T’emportes per escrit què canviaria i per on començar.',
        apartados: [
          { q: 'Quan val la pena?', a: 'Quan el que necessites va a mida: un programa de gestió, una automatització complexa o IA. Si el que necessites és una cosa tancada, com les cites o una web, passes directament a la proposta.' },
          { q: 'Què inclou i quant costa?', a: 'Una sessió de 60 a 90 minuts i el mapa de fins a tres processos. 150€, que es descompten del projecte si acceptes la proposta en els 30 dies següents.' },
        ],
        ejemplo: 'Imagina un taller de Lloret que arriba a divendres amb la sensació que la setmana se li n’ha anat en papers. L’auditoria li diu quantes hores són, en què, i què ha d’arreglar primer.',
      },
    },
  },
  {
    id: 'dominio', grupo: 'web', slug: { es: 'dominio-y-alojamiento-web', ca: 'domini-i-allotjament-web' },
    servicios: ['web-esencial', 'mantenimiento'], relacionados: ['copia-seguridad', 'rgpd'],
    textos: {
      es: {
        nombre: 'Dominio y alojamiento web',
        titulo: 'Dominio y alojamiento web: qué son y para qué sirven en tu negocio',
        entradilla: 'El dominio es la dirección de tu web (tunegocio.com) y el alojamiento es el ordenador donde vive, siempre encendido. Cuando se dice que algo está «en la nube», es eso: en un ordenador de otro al que entras por internet.',
        apartados: [
          { q: '¿A nombre de quién deben estar?', a: 'Al tuyo. El dominio y el alojamiento van a tu nombre: si un día cambias de proveedor, te los llevas.' },
          { q: '¿Cuál me recomiendas?', a: 'Hostinger, y no me llevo comisión.' },
        ],
        ejemplo: 'Imagina una peluquería de Blanes cuya web hizo un sobrino hace años, con el dominio a nombre de él. Cuando hay que cambiar algo, nadie tiene las claves. Con el dominio a su nombre, eso no pasa.',
      },
      ca: {
        nombre: 'Domini i allotjament web',
        titulo: 'Domini i allotjament web: què són i per a què serveixen al teu negoci',
        entradilla: 'El domini és l’adreça de la teva web (elteunegoci.com) i l’allotjament és l’ordinador on viu, sempre encès. Quan es diu que una cosa és «al núvol», és això: en un ordinador d’un altre al qual entres per internet.',
        apartados: [
          { q: 'A nom de qui han d’estar?', a: 'Al teu. El domini i l’allotjament van a nom teu: si un dia canvies de proveïdor, te’ls emportes.' },
          { q: 'Quin em recomanes?', a: 'Hostinger, i no m’emporto comissió.' },
        ],
        ejemplo: 'Imagina una perruqueria de Blanes amb una web que va fer un nebot fa anys, amb el domini a nom seu. Quan s’ha de canviar alguna cosa, ningú no té les claus. Amb el domini a nom seu, això no passa.',
      },
    },
  },
  {
    id: 'copia-seguridad', grupo: 'web', slug: { es: 'copia-de-seguridad', ca: 'copia-de-seguretat' },
    servicios: ['mantenimiento'], relacionados: ['dominio', 'rgpd'],
    textos: {
      es: {
        nombre: 'Copia de seguridad',
        titulo: 'Copia de seguridad: qué es y para qué sirve en tu negocio',
        entradilla: 'Una copia de seguridad es una foto de tu web o de tus datos guardada en otro sitio, para poder volver atrás si algo se rompe o se borra. Sin copia, lo perdido se pierde.',
        apartados: [
          { q: '¿Cada cuánto hay que hacerla?', a: 'Depende de lo que cambie. En el plan de mantenimiento Básico, las copias son semanales y la web está vigilada las 24 horas.' },
          { q: '¿Quién la hace?', a: 'Si tienes el mantenimiento, yo. Si no, alguien tiene que acordarse, y ese es el problema.' },
        ],
        ejemplo: 'Imagina una clínica de Tossa que actualiza su web y se le rompe la página de contacto un viernes. Con la copia de la semana, se vuelve a la versión que funcionaba.',
      },
      ca: {
        nombre: 'Còpia de seguretat',
        titulo: 'Còpia de seguretat: què és i per a què serveix al teu negoci',
        entradilla: 'Una còpia de seguretat és una foto de la teva web o de les teves dades guardada en un altre lloc, per poder tornar enrere si alguna cosa es trenca o s’esborra. Sense còpia, el que es perd es perd.',
        apartados: [
          { q: 'Cada quant s’ha de fer?', a: 'Depèn del que canviï. Al pla de manteniment Bàsic, les còpies són setmanals i la web està vigilada les 24 hores.' },
          { q: 'Qui la fa?', a: 'Si tens el manteniment, jo. Si no, algú se n’ha de recordar, i aquest és el problema.' },
        ],
        ejemplo: 'Imagina una clínica de Tossa que actualitza la seva web i se li trenca la pàgina de contacte un divendres. Amb la còpia de la setmana, es torna a la versió que funcionava.',
      },
    },
  },
  {
    id: 'verifactu', grupo: 'obligaciones', slug: { es: 'verifactu', ca: 'verifactu' },
    servicios: ['gestion'], relacionados: ['erp', 'rgpd'],
    fuentes: [
      { texto: 'Real Decreto-ley 43/2026 (BOE-A-2026-24701)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2026-24701', consultada: CONSULTA },
      { texto: 'AEAT, nota sobre el nuevo plazo de adaptación', url: 'https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/nota-informativa-ampliacion-plazo-adaptacion-facturacion.html', consultada: CONSULTA },
      { texto: 'AEAT, preguntas frecuentes de Verifactu (ámbitos de aplicación)', url: 'https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/preguntas-frecuentes/cuestiones-generales-ambitos-aplicacion.html', consultada: CONSULTA },
      { texto: 'AEAT, preguntas frecuentes de la factura electrónica', url: 'https://sede.agenciatributaria.gob.es/Sede/iva/factura-electronica/preguntas-frecuentes.html', consultada: CONSULTA },
      { texto: 'Real Decreto 238/2026 (BOE-A-2026-7295)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2026-7295', consultada: CONSULTA },
    ],
    textos: {
      es: {
        nombre: 'Verifactu',
        titulo: 'Verifactu: qué es y a quién le afecta',
        entradilla: 'Verifactu es el sistema de Hacienda que obliga a que los programas de facturación guarden cada factura de forma que no se pueda cambiar después. Hay que tenerlo antes del 6 de octubre de 2028, igual para autónomos que para sociedades.',
        apartados: [
          { q: '¿De dónde sale la fecha?', a: 'El Real Decreto 1007/2023 lo creó, y el Real Decreto-ley 43/2026, publicado en el BOE el 25 de noviembre de 2026, retrasó el plazo. La Agencia Tributaria lo concreta en su nota del 10 de diciembre de 2026: antes del 6 de octubre de 2028.' },
          { q: '¿Me afecta si facturo con Word, Excel o a mano?', a: 'Según la Agencia Tributaria, no, si los usas solo para escribir, imprimir y guardar las facturas, o si las haces a mano en un talonario. Sí, si facturas con un programa de facturación, o si tu hoja de cálculo te saca también los libros de IVA o la contabilidad. La Agencia Tributaria mira con qué expides la factura: que luego tu gestoría la pase a su contabilidad no cambia eso.' },
          { q: '¿Y la factura electrónica?', a: 'Es otra obligación, y llega el mismo día. Desde el 6 de octubre de 2028, las facturas que mandes a otras empresas y autónomos tendrán que ser electrónicas, en un formato que un PDF no cumple; si facturas más de 8 millones, desde el 6 de octubre de 2027. A tus clientes particulares, no.' },
          { q: '¿Qué hago con mis facturas mientras tanto?', a: 'En el programa de gestión a medida, las facturas salen en PDF hasta que Verifactu sea obligatorio para ti, y llegas cumpliendo Verifactu sin pagar más: con el módulo propio o, si no está a tiempo, con un programa que cumpla, conectado.' },
        ],
        ejemplo: 'Imagina un electricista de Lloret que hace las facturas en Word. Las de sus clientes particulares puede seguir haciéndolas así. Las que manda a la constructora que le subcontrata, desde el 6 de octubre de 2028, no.',
      },
      ca: {
        nombre: 'Verifactu',
        titulo: 'Verifactu: què és i a qui afecta',
        entradilla: 'Verifactu és el sistema d’Hisenda que obliga que els programes de facturació guardin cada factura de manera que no es pugui canviar després. Cal tenir-lo abans del 6 d’octubre de 2028, igual per als autònoms que per a les societats.',
        apartados: [
          { q: 'D’on surt la data?', a: 'El Reial decret 1007/2023 el va crear, i el Reial decret llei 43/2026, publicat al BOE el 25 de novembre de 2026, en va endarrerir el termini. L’Agència Tributària el concreta a la seva nota del 10 de desembre de 2026: abans del 6 d’octubre de 2028.' },
          { q: 'M’afecta si facturo amb Word, Excel o a mà?', a: 'Segons l’Agència Tributària, no, si els fas servir només per escriure, imprimir i guardar les factures, o si les fas a mà en un talonari. Sí, si factures amb un programa de facturació, o si el teu full de càlcul també et treu els llibres d’IVA o la comptabilitat. L’Agència Tributària mira amb què emets la factura: que després la teva gestoria la passi a la seva comptabilitat no ho canvia.' },
          { q: 'I la factura electrònica?', a: 'És una altra obligació, i arriba el mateix dia. A partir del 6 d’octubre de 2028, les factures que enviïs a altres empreses i autònoms hauran de ser electròniques, en un format que un PDF no compleix; si factures més de 8 milions, a partir del 6 d’octubre de 2027. Als teus clients particulars, no.' },
          { q: 'Què faig amb les meves factures mentrestant?', a: 'Al programa de gestió a mida, les factures surten en PDF fins que Verifactu sigui obligatori per a tu, i hi arribes complint Verifactu sense pagar més: amb el mòdul propi o, si no és a temps, amb un programa que compleixi, connectat.' },
        ],
        ejemplo: 'Imagina un electricista de Lloret que fa les factures amb Word. Les dels seus clients particulars pot continuar fent-les així. Les que envia a la constructora que el subcontracta, a partir del 6 d’octubre de 2028, no.',
      },
    },
  },
  {
    id: 'rgpd', grupo: 'obligaciones', slug: { es: 'rgpd-y-proteccion-de-datos', ca: 'rgpd-i-proteccio-de-dades' },
    servicios: ['citas', 'ia'], relacionados: ['verifactu', 'copia-seguridad'],
    fuentes: [
      { texto: 'Reglamento (UE) 2016/679, RGPD (DOUE-L-2016-80807)', url: 'https://www.boe.es/buscar/doc.php?id=DOUE-L-2016-80807', consultada: CONSULTA },
      { texto: 'Ley Orgánica 3/2018 (BOE-A-2018-16673)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673', consultada: CONSULTA },
      { texto: 'AEPD, guías', url: 'https://www.aepd.es/guias-y-herramientas/guias', consultada: CONSULTA },
    ],
    textos: {
      es: {
        nombre: 'RGPD y protección de datos',
        titulo: 'RGPD y protección de datos: qué es y qué te toca en tu negocio',
        entradilla: 'El RGPD es la ley europea que dice cómo se pueden guardar y usar los datos de las personas. Si un proveedor trata los datos de tus clientes por ti, tenéis que firmar un contrato que lo regule.',
        apartados: [
          { q: '¿Qué contrato?', a: 'El de encargado del tratamiento, que pide el artículo 28 del RGPD. Lo firmamos siempre que mis programas guardan datos de tus clientes.' },
          { q: '¿Y si son datos de salud?', a: 'Son una categoría especial (artículo 9 del RGPD) y piden más cuidado. Si tu negocio los trata, el contrato lo recoge.' },
        ],
        ejemplo: 'Imagina una clínica de fisioterapia de Blanes que pasa de la libreta a un programa de citas. Los datos de sus pacientes siguen siendo suyos; el contrato dice qué puedo hacer yo con ellos y qué no.',
      },
      ca: {
        nombre: 'RGPD i protecció de dades',
        titulo: 'RGPD i protecció de dades: què és i què et toca al teu negoci',
        entradilla: 'L’RGPD és la llei europea que diu com es poden guardar i fer servir les dades de les persones. Si un proveïdor tracta les dades dels teus clients per tu, heu de signar un contracte que ho reguli.',
        apartados: [
          { q: 'Quin contracte?', a: 'El d’encarregat del tractament, que demana l’article 28 de l’RGPD. El signem sempre que els meus programes guarden dades dels teus clients.' },
          { q: 'I si són dades de salut?', a: 'Són una categoria especial (article 9 de l’RGPD) i demanen més cura. Si el teu negoci en tracta, el contracte ho recull.' },
        ],
        ejemplo: 'Imagina una clínica de fisioteràpia de Blanes que passa de la llibreta a un programa de cites. Les dades dels seus pacients continuen sent seves; el contracte diu què puc fer jo amb elles i què no.',
      },
    },
  },
];

/** Lo que comparten todas las paginas del glosario: titulos del indice y de los apartados, y la pregunta del cierre. */
export const ETIQUETAS_GLOSARIO: Record<IdiomaGlosario, {
  glosario: string; tituloIndice: string; entradillaIndice: string; descripcionIndice: string;
  grupos: Record<Grupo, string>; ejemplo: string; servicios: string; terminos: string; fuentes: string; consultada: string;
  cierre: string;
}> = {
  es: {
    glosario: 'Glosario',
    tituloIndice: 'Glosario: las palabras de la tecnología, explicadas para tu negocio',
    entradillaIndice: 'Quince palabras que oirás cuando hables de citas, webs, programas o IA, explicadas sin tecnicismos y con un ejemplo de un negocio de aquí.',
    descripcionIndice: 'Reservas online, CRM, Verifactu, agente de IA… Quince palabras de la tecnología explicadas para un negocio pequeño de la Costa Brava, con un ejemplo cada una.',
    grupos: { atender: 'Atender a tus clientes', organizar: 'Organizar el negocio', web: 'Tu web', obligaciones: 'Datos y obligaciones' },
    ejemplo: 'Un ejemplo', servicios: 'Lo que te sirve', terminos: 'Otras palabras', fuentes: 'Fuentes', consultada: 'consultada el',
    cierre: '¿Quieres saber si esto te sirve a ti?',
  },
  ca: {
    glosario: 'Glossari',
    tituloIndice: 'Glossari: les paraules de la tecnologia, explicades per al teu negoci',
    entradillaIndice: 'Quinze paraules que sentiràs quan parlis de cites, webs, programes o IA, explicades sense tecnicismes i amb un exemple d’un negoci d’aquí.',
    descripcionIndice: 'Reserves en línia, CRM, Verifactu, agent d’IA… Quinze paraules de la tecnologia explicades per a un negoci petit de la Costa Brava, amb un exemple cadascuna.',
    grupos: { atender: 'Atendre els teus clients', organizar: 'Organitzar el negoci', web: 'La teva web', obligaciones: 'Dades i obligacions' },
    ejemplo: 'Un exemple', servicios: 'El que et serveix', terminos: 'Altres paraules', fuentes: 'Fonts', consultada: 'consultada el',
    cierre: 'Vols saber si això et serveix a tu?',
  },
};

export const GRUPOS: Grupo[] = ['atender', 'organizar', 'web', 'obligaciones'];

export const esIdiomaGlosario = (l: Locale): l is IdiomaGlosario => (IDIOMAS_GLOSARIO as Locale[]).includes(l);
export const rutaIndiceGlosario = (lng: IdiomaGlosario) => `/${lng}/${FAMILIA_GLOSARIO[lng]}`;
export const rutaTermino = (t: Termino, lng: IdiomaGlosario) => `${rutaIndiceGlosario(lng)}/${t.slug[lng]}`;
export const terminoPorId = (id: string) => GLOSARIO.find((t) => t.id === id);

export function terminoPorSlug(lng: Locale, familia: string, slug: string): Termino | undefined {
  if (!esIdiomaGlosario(lng) || familia !== FAMILIA_GLOSARIO[lng]) return undefined;
  return GLOSARIO.find((t) => t.slug[lng] === slug);
}

/** Para la etiqueta `description`: la entradilla, cortada en una palabra entera si pasa de 158 caracteres. */
export function descripcionTermino(t: Termino, lng: IdiomaGlosario): string {
  const e = t.textos[lng].entradilla;
  return e.length > 158 ? `${e.slice(0, 155).replace(/\s+\S*$/, '')}…` : e;
}
