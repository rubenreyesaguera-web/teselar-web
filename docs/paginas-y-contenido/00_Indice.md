# Páginas y contenido de la web · índice

> Plan de la línea de `07_Pendientes` «Web: ideas sacadas de `karyanspace.es` y de `bigseo.com`» (11/12/2026).
> **Escrito el 2026-12-11, en sesión de plan; se construye en otra sesión.** Las decisiones (W1 a W9 y W3b) las tomó Rubén una a
> una ese mismo día. Si este fichero y la bóveda se contradicen, manda la bóveda (`02_Log_de_Decisiones.md`).

## Cómo se lee cada documento

- **Decidido:** lo que cerró Rubén, con su número (W1…W9).
- **Propuesta de Claude:** lo que no decidió Rubén. Va marcado así y se le enseña antes de construirlo.
- **Por decidir:** lo que falta y en qué fase se decide.

Lo que no esté decidido no se rellena: se busca en una fuente o se pregunta (ADR-025).

## Documentos

| # | Documento | Qué contiene |
|---|---|---|
| 00 | `00_Indice.md` | Este índice y el registro de decisiones |
| 03 | `03_PRD.md` | Qué páginas y piezas se hacen, para quién y qué lleva cada una |
| 04 | `04_UX_UI.md` | Cómo se ve y se recorre: franja, bloque de cierre, «Trabajos reales», plantillas y navegación |
| 05 | `05_SAD.md` | Rutas, idiomas, datos de cada página, schema, sitemap, `llms.txt` y contador |
| 08 | `08_Datos_y_Cumplimiento.md` | Capturas con datos de ejemplo, lo legal y fiscal con fuente, lo que no se dice |
| 09 | `09_Operacion.md` | Cómo se mide con Search Console y el contador, y cuándo se añade una página |
| 10 | `10_Plan_de_Implementacion.md` | Fases con su entrega, su prueba y lo que hace Rubén; tabla de trazabilidad |

**No aplican, y por qué:** **MRD** (no hay mercado nuevo: es el mismo cliente de la web, doc 06 y ADR-110); **BRD** (no cambia
ni un precio ni una condición; las páginas reutilizan los del catálogo); **ERD** (no hay datos nuevos: el contador de visitas
ya guarda la ruta de cualquier página, `src/lib/estadisticas/visita.ts`); **TSD** (no hay lógica nueva que merezca documento
aparte: las pruebas van en el plan y en el SAD).

## Registro de decisiones (Rubén, 11/12/2026)

| # | Decisión | Lo decidido |
|---|---|---|
| W1 | Qué se construye primero | **Todo, por fases**, primero lo que convierte a quien ya llega: F1 franja, bloque de cierre, «Trabajos reales», `Person`, `llms.txt` (y las páginas de servicio, W9); F2 gremios con material; F3 investigar y escribir el resto de gremios; F4 pueblos con contenido propio y glosario. Rubén pidió «A y B completas» en vez de dos gremios de prueba |
| W2 | Qué gremios | **Los siete del subtítulo de la portada, una página cada uno**: peluquería y estética; instaladores (con fontaneros y electricistas); reformas; talleres; clínicas; inmobiliarias; gestorías. **Agrupados**; uno se parte en dos solo si Search Console enseña búsquedas separadas. La de clínicas no pisa a FisioVAM (se mira en su sesión) |
| W3 | Qué pueblos | **Lloret y Blanes ya** (tienen contenido propio: docs 19 y 21); Tossa cuando haya material. **Más una fase de investigación de los pueblos a 15 km de Lloret** (línea recta salvo que Rubén diga carretera); cada uno entra cuando la investigación le encuentre contenido propio |
| W4 | Idiomas de las páginas nuevas | **Castellano y catalán siempre; inglés solo en pueblos y en los gremios con mucho cliente extranjero** (peluquería y estética, inmobiliarias). Las páginas de servicio, en los tres (W9: su texto ya existe en los tres) |
| W5 | «Trabajos reales» | **Sale en la F1 con lo que se puede enseñar hoy** (citas, demo de gestión, asistente de la web, resumen del correo), con datos de ejemplo, **y con el hueco de Argen preparado** con la plantilla de caso; Argen entra cuando conteste su dueña |
| W6 | Franja bajo el titular | **«Precio cerrado antes de empezar · Sin permanencia · En Lloret de Mar · Castellano, català, English»** (pasada por `marketing-psychology` y `offers`; se ensaya al construir) |
| W7 | Glosario | **C ampliada: unos 15 términos que llevan a un servicio** (CRM, programa de gestión, recordatorios por WhatsApp, reservas online, automatización, asistente de IA, agente de IA, API e integración, nube y alojamiento, copia de seguridad, Verifactu, WhatsApp Business, RGPD y protección de datos…); crece con Search Console. Lo legal y fiscal, con fuente oficial y fecha de consulta |
| W3b | ¿Tossa con Lloret y Blanes? (salió al escribir el PRD: sí había material, docs 10 y ADR-035) | **Sí, en la F4, con las cifras al día:** se repiten los escaneos de los tres pueblos antes de publicar y las tres páginas salen con la misma fecha |
| W8 | Bloque de cierre | **Pregunta propia de cada página + botón «Charla gratis · 30 min» a la reserva + debajo, pequeño, «¿Prefieres escribir? WhatsApp» y la nota de siempre.** Las preguntas las redacta Claude y se le enseñan marcadas |
| W8b | Schema `Person` | **Nombre y papel (fundador), enlazado solo a los perfiles de Teselar**; sin los personales de Rubén (la marca es Teselar, no su nombre) |
| W9 | Páginas de servicio | **Una por cada servicio del catálogo (10: los 9 y el mantenimiento), en los tres idiomas, con schema `Service`**; la portada se acorta a un resumen que enlaza a ellas. Al final de la F1, antes de los gremios |

## Lo que ya tenemos y no se toca (comprobado en producción el 11/12)

`llms.txt`, `robots.txt` abierto a los buscadores de IA, datos estructurados con servicios, precios y 19 preguntas, barra fija
de contacto en el móvil, cookies solo tras consentir.

## No se copia

De karyanspace: el widget de reseñas de Google (tenemos pocas) y el «24/7». De bigseo: Elementor y su peso (portada de 2,5 MB y
142 peticiones frente a nuestros 364 KB y 19), el formulario largo con la facturación, y la poda y el «modificado hoy» de un
blog de cientos de artículos.

## Normas que mandan sobre todo esto

- **ADR-111:** las skills de Emil Kowalski, Impeccable y Taste; el detector de Impeccable antes y después, a 1280 y a 390.
- **Doc 32:** todo texto nuevo pasa por el ensayo con clientes simulados (lector de fuera, nunca predictor).
- **ADR-123:** la web **no dice** que el código lo escribe una IA hasta que se decida con la reacción de Instagram; y nunca
  con qué herramienta se trabaja (norma del 31/10).
- **Estilo de textos de cara al cliente** (`02_Base_Conocimiento/Herramientas_y_Meta/`): español de España, sin calcos.
- **ADR-025:** nada inventado. Un gremio o un pueblo sin material real no tiene página hasta tenerlo.
