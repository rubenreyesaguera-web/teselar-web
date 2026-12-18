# 03 · PRD · Qué se hace

> Escrito el 2026-12-11. Decisiones W1-W9 en `00_Indice.md`. Lo marcado *(propuesta de Claude)* no está decidido.

## Para quién

El mismo cliente de la web (doc 06, ADR-110): dueños de negocios pequeños de Lloret y la Costa Brava, de los gremios del
subtítulo de la portada, que llegan por tres caminos:

1. **Desde Instagram, el anuncio o un enlace por WhatsApp** a la portada: ya saben quién es Rubén; necesitan pruebas y un
   paso fácil. Para ellos, la **F1** (franja, «Trabajos reales», bloque de cierre).
2. **Desde Google, buscando su problema o su gremio** («programa para peluquería», «recordatorios de citas por WhatsApp»):
   no conocen a Teselar. Para ellos, las páginas de **servicio, gremio, pueblo y glosario** (F1 a F5).
3. **Desde un asistente de IA** que resume lo que lee: para él, el schema, el `llms.txt` y que cada página conteste preguntas
   con frases completas.

## Lo que se construye

### 1. Franja de pruebas bajo el titular (F1, W6)

Cuatro datos cortos, en los tres idiomas:
**«Precio cerrado antes de empezar · Sin permanencia · En Lloret de Mar · Castellano, català, English»**.
Los idiomas van cada uno en su lengua, también en las versiones `ca` y `en` de la portada. Se cumple todo hoy: cada servicio
lleva su precio y todos dicen «sin permanencia» (`dictionaries.ts`); el precio cerrado va en la propuesta y el contrato.

### 2. Bloque de cierre (F1, W8)

Un solo componente en **todas las páginas públicas** (portada, servicio, gremio, pueblo, glosario, demo y recurso):

- **Título:** la pregunta propia de esa página (la escribe Claude y se le enseña a Rubén marcada como suya).
- **Botón:** «Charla gratis · 30 min» → `RESERVA_DIAGNOSTICO` (`src/lib/reserva.ts`), con su origen (`?o=web`).
- **Debajo, pequeño:** «¿Prefieres escribir? WhatsApp» y la nota de siempre (`hero.cta_note`).

No sustituye a las dos bandas de la portada (ADR-110): en la portada, el bloque **es** la última de ellas *(propuesta de
Claude: no añadir una tercera banda, que ADR-110 solo admite con datos)*.

### 3. «Trabajos reales» (F1, W5)

Un apartado de la portada (tres idiomas) con **una captura y una línea** por trabajo, todo con datos de ejemplo:

| Trabajo | Qué se enseña | Enlace |
|---|---|---|
| Citas que se reservan solas | La página de reservas de Teselar (la que ya se usa para la charla) y el correo de confirmación | página de servicio 02 |
| Programa de gestión | La demo de gestión (`/demo`) | `/demo` y página de servicio 08 |
| Asistente de la web | Una conversación con el asistente de la web | página de servicio 09 |
| Resumen del correo de cada mañana | Un resumen con correos inventados | página de servicio 03 |
| **Argen (hueco preparado)** | Plantilla de caso: empresa, problema, solución, tres pasos, antes y después con cifra, la frase de la dueña y la línea «resultados de un proyecto concreto». Se dice que es la empresa de la familia (doc 06) | entra cuando conteste (`07_Pendientes`) |

**En ninguna captura se ve con qué herramienta se trabaja** (norma del 31/10) **ni se dice que el código lo escribe una IA**
(ADR-123). Nada de SynKronos ni de Instalaciones AG (ADR-110).

### 4. Páginas de servicio (final de F1, W9)

**Diez**: 01 Auditoría de Procesos, 02 Citas que se reservan solas, 03 Automatizaciones, 04 Web Esencial, 05 Tienda Online,
06 Web Completa, 07 Web Inmobiliaria, 08 Programas de gestión a medida, 09 IA en tu empresa y Mantenimiento. En los tres
idiomas.

Cada una lleva: para quién, qué incluye, precio, qué no entra, sus preguntas frecuentes (las de la portada que le tocan),
qué trabajo real le corresponde, a qué gremios sirve (enlaces, cuando existan) y el bloque de cierre. **El texto sale del que
ya está en `dictionaries.ts`**; no se reescribe el catálogo. Schema `Service` con su `Offer`.

**La portada se acorta** *(propuesta de Claude)*: cada tarjeta del catálogo se queda en título, para quién, precio y «Ver qué
incluye» → su página. Se mide el antes y el después (pantallas en móvil y escritorio, Impeccable y Lighthouse), como en el
ADR-110.

### 5. Páginas de gremio (F2 y F3, W2, W4)

Siete páginas, agrupadas:

| Gremio | Fase | Idiomas | Material de partida |
|---|---|---|---|
| Peluquería y estética | F2 | es, ca, en | Doc 13 (visitas: Kapriz, Remei…), doc 26 (charla al gremio), rutas de los docs 19 y 21 |
| Instaladores (fontaneros, electricistas, clima) | F2 | es, ca | Lead de Instalaciones AG (doc 29, **sin nombrarle ni enseñar nada suyo**), lampistas de los escaneos de Lloret y Blanes |
| Reformas | F3 | es, ca | Investigación en fuentes públicas |
| Talleres | F3 | es, ca | Investigación |
| Clínicas | F3 | es, ca | Investigación; el producto de citas (`teselar-citas`, ADR-120; FisioVAM ya no existe como tal, Rubén, 17/12) |
| Inmobiliarias | F3 | es, ca, en | Investigación |
| Gestorías | F3 | es, ca | Investigación |

**Contenido propio de cada una** (no el mismo texto cambiando el nombre): su problema en palabras del gremio, **su ejemplo**
(un día de su negocio con y sin la pieza), **su pregunta frecuente**, qué servicios le sirven (enlaces a sus páginas de
servicio con un texto que es una búsqueda real), el trabajo real que más se le parece y el bloque de cierre con su pregunta.

Un gremio **se parte en dos** solo si Search Console enseña búsquedas separadas (W2).

### 6. Páginas de pueblo (F4 y F5, W3)

- **F4: Lloret de Mar, Blanes y Tossa de Mar** (W3b), en es, ca y en.
- **F5: investigación de los pueblos a 15 km de Lloret** (lista por coordenadas, en línea recta; a ojo Vidreres,
  Maçanet de la Selva, Palafolls y Malgrat, **sin comprobar**). Cada uno tiene página cuando se le encuentra contenido propio.

**Contenido propio de cada pueblo:** qué negocios hay y cómo se reservan hoy (los escaneos de los docs 19 y 21 dan cifras
agregadas: por ejemplo, en Blanes, 33 de 85 negocios de cita previa con 30 reseñas o más no tenían ni web ni reserva en su
ficha, a 22/09/2026, **sin nombrar a ninguno**), la temporada alta y el cliente extranjero, en qué idiomas se atiende, y la
cercanía real («estoy en Lloret»). Sin esto, la página no se publica: la política de Google contra las «páginas puerta» castiga
las páginas por localidad que repiten el texto.

**W3b (decidida):** en la W3 se dijo que de Tossa no había material, y sí lo hay (los doce negocios del doc 10 y del ADR-035,
y su escaneo de julio). **Tossa entra en la F4 con Lloret y Blanes, con los escaneos de los tres repetidos antes de publicar**,
para que las tres páginas salgan con cifras de la misma fecha.

### 7. Glosario (F4, W7)

Unos 15 términos en es y ca, cada uno con una página corta con la plantilla de artículo (abajo): CRM, programa de gestión,
recordatorios por WhatsApp, reservas online, automatización, asistente de IA, agente de IA, API e integración, nube y
alojamiento, copia de seguridad, Verifactu, WhatsApp Business, RGPD y protección de datos *(la lista exacta, propuesta de
Claude al empezar la F4)*. **Cada término enlaza al menos a una página de servicio**; el que no tenga adónde ir no entra. Los
términos se enlazan entre ellos. Una página índice del glosario.

**Crece con datos:** un término nuevo entra si Search Console enseña que nos lo buscan y si lleva a un servicio.

### 8. Schema y `llms.txt` (F1 y cada fase)

- **`Person`** con nombre y papel (fundador), enlazado solo a los perfiles de Teselar (W8b).
- **`Service`** en cada página de servicio; **`FAQPage`** donde haya preguntas; **`Article`** en el glosario;
  **`BreadcrumbList`** en todas las páginas nuevas *(propuesta de Claude)*.
- **`llms.txt` por secciones, una línea por página** (servicios, gremios, pueblos, glosario, trabajos, recursos), como el de
  bigseo (165 líneas), conservando lo que ya explica el nuestro (cómo se empieza, el catálogo con precios). Se pone al día en
  cada fase.

## Plantillas fijas (idea 9 de bigseo)

- **Artículo (glosario y recursos):** título «X: qué es y para qué sirve en tu negocio»; entradilla de dos frases que ya
  contesta; H2 que son preguntas reales; un ejemplo de un negocio de aquí; preguntas frecuentes al final; enlaces a sus
  servicios y a dos términos más; bloque de cierre.
- **Caso:** empresa (o «la empresa de mi familia»), problema, solución, tres pasos, antes y después con cifra medida, su
  frase tal cual y la línea «resultados de un proyecto concreto». Sin cifra medida, no hay «antes y después» con número.

## Lo que no entra

- El widget de reseñas de Google y el «24/7» (karyanspace); Elementor, el formulario largo y la poda de blog (bigseo).
- Blog o artículos de opinión: solo glosario y recursos con plantilla.
- Cambiar precios, condiciones o el catálogo: las páginas reutilizan lo publicado.
- Decir en la web que el código lo escribe una IA (ADR-123).
